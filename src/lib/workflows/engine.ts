import type { SupabaseClient } from '@supabase/supabase-js';
import {
  AIProviderError,
  generateText,
  type AIProviderAdapter,
} from '@/lib/ai';
import {
  buildAccurateWorkflowSummary,
  executeSpecialistByRole,
  runCoordinatorAgent,
} from '@/lib/agents';
import { buildCompactCompanySummary } from '@/lib/company-profile';
import { computeContentHash, splitIntoChunks } from '@/lib/knowledge/chunker';
import { retrieveRelevantKnowledge } from '@/lib/knowledge/retriever';
import { truncate } from '@/lib/utils';
import type {
  AIProviderName,
  AgentRecord,
  CompanyProfile,
  Deliverable,
  ExecutionMode,
  KnowledgeTrustStatus,
  Project,
  TokenUsageMetadata,
  Workflow,
  WorkflowTask,
} from '@/types/database';

const DEFAULT_SPECIALISTS: Array<'research' | 'product' | 'marketing'> = [
  'research',
  'product',
  'marketing',
];

async function loadCompanyAndProjectContext(
  supabase: SupabaseClient,
  organizationId: string,
  projectId: string | null
) {
  const [orgRes, profileRes, projectRes, agentsRes] = await Promise.all([
    supabase.from('organizations').select('id, name').eq('id', organizationId).single(),
    supabase
      .from('company_profiles')
      .select('*')
      .eq('organization_id', organizationId)
      .maybeSingle(),
    projectId
      ? supabase.from('projects').select('*').eq('id', projectId).maybeSingle()
      : Promise.resolve({ data: null }),
    supabase.from('agents').select('*').eq('organization_id', organizationId),
  ]);

  const orgName = orgRes.data?.name || 'Workspace Organization';
  const profile = (profileRes.data as CompanyProfile | null) ?? null;
  const project = (projectRes.data as Project | null) ?? null;
  const agents = ((agentsRes.data as AgentRecord[] | null) ?? []);

  const compactCompanySummary =
    profile?.compact_summary?.trim() || buildCompactCompanySummary(orgName, profile);

  const projectSummary = project
    ? `Project: ${project.name} (${project.status}) — ${project.description || 'No description'}`
    : undefined;

  return {
    orgName,
    profile,
    project,
    agents,
    compactCompanySummary,
    projectSummary,
  };
}

/**
 * Step 1: Persists the workflow row BEFORE model calls (idempotent), runs the
 * CEO / Coordinator Agent to plan specialist tasks, and persists all workflow_tasks.
 */
export async function createAndPlanWorkflow(params: {
  supabase: SupabaseClient;
  organizationId: string;
  projectId?: string | null;
  userId: string;
  userRequest: string;
  executionMode: ExecutionMode;
  idempotencyKey: string;
  customAdapters?: Record<AIProviderName, AIProviderAdapter>;
}): Promise<{ workflow: Workflow; tasks: WorkflowTask[]; deduplicated: boolean }> {
  const {
    supabase,
    organizationId,
    projectId = null,
    userId,
    userRequest,
    executionMode,
    idempotencyKey,
    customAdapters,
  } = params;

  // Idempotency check: prevent duplicate workflows on double-click
  const { data: existingWorkflow } = await supabase
    .from('workflows')
    .select('*')
    .eq('organization_id', organizationId)
    .eq('idempotency_key', idempotencyKey)
    .maybeSingle();

  if (existingWorkflow) {
    const { data: existingTasks } = await supabase
      .from('workflow_tasks')
      .select('*')
      .eq('workflow_id', existingWorkflow.id)
      .order('created_at', { ascending: true });

    return {
      workflow: existingWorkflow as Workflow,
      tasks: ((existingTasks as WorkflowTask[] | null) ?? []),
      deduplicated: true,
    };
  }

  // Persist workflow BEFORE any LLM call so state is durable even if provider fails
  const provisionalTitle = truncate(userRequest.split(/[.?!\n]/)[0] || userRequest, 72);
  const { data: insertedWorkflow, error: insertWfErr } = await supabase
    .from('workflows')
    .insert({
      organization_id: organizationId,
      project_id: projectId,
      created_by: userId,
      title: provisionalTitle,
      user_request: userRequest,
      execution_mode: executionMode,
      status: 'queued',
      idempotency_key: idempotencyKey,
      started_at: new Date().toISOString(),
    })
    .select('*')
    .single();

  if (insertWfErr || !insertedWorkflow) {
    throw new Error(insertWfErr?.message || 'Failed to persist workflow record');
  }

  await supabase.from('activity_logs').insert({
    organization_id: organizationId,
    workflow_id: insertedWorkflow.id,
    event_type: 'workflow_created',
    message: `Founder submitted objective: "${truncate(userRequest, 110)}"`,
  });

  const ctx = await loadCompanyAndProjectContext(supabase, organizationId, projectId);
  const coordinatorRecord = ctx.agents.find((a) => a.role_key === 'coordinator') ?? null;

  const enabledSpecialists = ctx.agents
    .filter(
      (a): a is AgentRecord & { role_key: 'research' | 'product' | 'marketing' } =>
        a.role_key !== 'coordinator' && a.is_enabled
    )
    .map((a) => a.role_key);

  const activeSpecialists =
    enabledSpecialists.length > 0 ? enabledSpecialists : DEFAULT_SPECIALISTS;

  // Retrieve high-level prior company memory so CEO/Coordinator knows existing context
  const priorMemory = await retrieveRelevantKnowledge({
    supabase,
    organizationId,
    projectId,
    query: userRequest,
    allowedStatuses: ['approved_fact', 'imported_source', 'ai_suggestion'],
    maxChunks: 3,
    enableVectorSearch: false,
  });

  const enrichedCompanyContext =
    priorMemory.sources.length > 0
      ? `${ctx.compactCompanySummary}\n\nRelevant Saved Company Memory:\n${priorMemory.formattedContext}`
      : ctx.compactCompanySummary;

  try {
    const planned = await runCoordinatorAgent(
      {
        userRequest,
        compactCompanySummary: enrichedCompanyContext,
        projectSummary: ctx.projectSummary,
        enabledSpecialists: activeSpecialists,
        executionMode,
      },
      {
        coordinatorRecord,
        customAdapters,
      }
    );

    // First insert tasks without UUID depends_on so we get real task UUIDs, then link dependencies
    const stepKeyToTaskId = new Map<string, string>();
    const insertedTasks: WorkflowTask[] = [];

    for (let idx = 0; idx < planned.plan.tasks.length; idx++) {
      const spec = planned.plan.tasks[idx];
      const specialistRecord = ctx.agents.find((a) => a.role_key === spec.agent_role) ?? null;
      const depTaskIds = spec.depends_on_steps
        .map((stepKey) => stepKeyToTaskId.get(stepKey))
        .filter((id): id is string => Boolean(id));

      const { data: taskRow, error: taskErr } = await supabase
        .from('workflow_tasks')
        .insert({
          workflow_id: insertedWorkflow.id,
          organization_id: organizationId,
          agent_id: specialistRecord?.id ?? null,
          agent_role: spec.agent_role,
          step_key: spec.step_key,
          title: spec.title,
          description: spec.description,
          deliverable_type: spec.deliverable_type,
          requires_approval: spec.requires_approval,
          input_json: {
            knowledge_query: spec.knowledge_query,
            approval_action_type: spec.approval_action_type,
            depends_on_steps: spec.depends_on_steps,
          },
          status: 'queued',
          depends_on: depTaskIds,
          idempotency_key: `${insertedWorkflow.id}:${spec.step_key}`,
        })
        .select('*')
        .single();

      if (taskErr || !taskRow) {
        throw new Error(taskErr?.message || `Failed to persist task ${spec.step_key}`);
      }

      stepKeyToTaskId.set(spec.step_key, taskRow.id);
      insertedTasks.push(taskRow as WorkflowTask);

      if (depTaskIds.length > 0) {
        await supabase.from('workflow_task_dependencies').insert(
          depTaskIds.map((depId) => ({
            organization_id: organizationId,
            workflow_id: insertedWorkflow.id,
            task_id: taskRow.id,
            depends_on_task_id: depId,
          }))
        );
      }
    }

    const { data: updatedWf } = await supabase
      .from('workflows')
      .update({
        title: planned.title,
        plan_json: planned.plan,
        status: 'queued',
        usage_metadata: planned.plan.usage ?? null,
      })
      .eq('id', insertedWorkflow.id)
      .select('*')
      .single();

    await supabase.from('activity_logs').insert({
      organization_id: organizationId,
      workflow_id: insertedWorkflow.id,
      event_type: 'plan_created',
      message: `CEO Coordinator planned ${insertedTasks.length} tasks across ${planned.plan.selected_specialists.join(', ')} (${planned.plan.coordinator_provider?.toUpperCase()}).`,
      metadata_json: {
        provider: planned.plan.coordinator_provider,
        model: planned.plan.coordinator_model,
      },
    });

    return {
      workflow: (updatedWf as Workflow) ?? (insertedWorkflow as Workflow),
      tasks: insertedTasks,
      deduplicated: false,
    };
  } catch (err) {
    const errMsg = err instanceof Error ? err.message : 'Coordinator planning failed';
    const { data: failedWf } = await supabase
      .from('workflows')
      .update({
        status: 'failed',
        summary: `Coordinator planning failed: ${errMsg}`,
      })
      .eq('id', insertedWorkflow.id)
      .select('*')
      .single();

    await supabase.from('activity_logs').insert({
      organization_id: organizationId,
      workflow_id: insertedWorkflow.id,
      event_type: 'planning_failed',
      message: `Coordinator failed to generate plan: ${truncate(errMsg, 180)}`,
    });

    throw new Error(failedWf?.summary || errMsg);
  }
}

/**
 * Step 2: Executes queued (and optionally specified failed) tasks in dependency-ordered
 * parallel waves, saves each deliverable & memory item immediately, and synthesizes
 * a Combined Master Deliverable upon completion. Never reruns completed tasks!
 */
export async function executeWorkflowTasks(params: {
  supabase: SupabaseClient;
  workflowId: string;
  userId: string;
  retryFailedTasks?: boolean;
  onlyTaskId?: string;
  simulateFailureForProvider?: AIProviderName;
  customAdapters?: Record<AIProviderName, AIProviderAdapter>;
}): Promise<{
  workflow: Workflow;
  tasks: WorkflowTask[];
  deliverables: Deliverable[];
}> {
  const {
    supabase,
    workflowId,
    userId,
    retryFailedTasks = true,
    onlyTaskId,
    simulateFailureForProvider,
    customAdapters,
  } = params;

  const { data: wfData, error: wfErr } = await supabase
    .from('workflows')
    .select('*')
    .eq('id', workflowId)
    .single();

  if (wfErr || !wfData) {
    throw new Error(wfErr?.message || 'Workflow not found');
  }

  let workflow = wfData as Workflow;
  if (workflow.status === 'cancelled') {
    throw new Error('Cancelled workflows cannot be executed.');
  }

  const { data: initialTasksData } = await supabase
    .from('workflow_tasks')
    .select('*')
    .eq('workflow_id', workflowId)
    .order('created_at', { ascending: true });

  const tasks = ((initialTasksData as WorkflowTask[] | null) ?? []);

  // If workflow failed during initial Coordinator planning (0 tasks exist), re-run planning now!
  if (tasks.length === 0) {
    const ctx = await loadCompanyAndProjectContext(
      supabase,
      workflow.organization_id,
      workflow.project_id
    );
    const coordinatorRecord = ctx.agents.find((a) => a.role_key === 'coordinator') ?? null;
    const enabledSpecialists = ctx.agents
      .filter(
        (a): a is AgentRecord & { role_key: 'research' | 'product' | 'marketing' } =>
          a.role_key !== 'coordinator' && a.is_enabled
      )
      .map((a) => a.role_key);

    const planned = await runCoordinatorAgent(
      {
        userRequest: workflow.user_request,
        compactCompanySummary: ctx.compactCompanySummary,
        projectSummary: ctx.projectSummary,
        enabledSpecialists:
          enabledSpecialists.length > 0 ? enabledSpecialists : DEFAULT_SPECIALISTS,
        executionMode: workflow.execution_mode,
      },
      { coordinatorRecord, simulateFailureForProvider, customAdapters }
    );

    const stepKeyToTaskId = new Map<string, string>();
    for (const spec of planned.plan.tasks) {
      const specialistRecord = ctx.agents.find((a) => a.role_key === spec.agent_role) ?? null;
      const depTaskIds = spec.depends_on_steps
        .map((sk) => stepKeyToTaskId.get(sk))
        .filter((id): id is string => Boolean(id));

      const { data: tRow } = await supabase
        .from('workflow_tasks')
        .insert({
          workflow_id: workflow.id,
          organization_id: workflow.organization_id,
          agent_id: specialistRecord?.id ?? null,
          agent_role: spec.agent_role,
          step_key: spec.step_key,
          title: spec.title,
          description: spec.description,
          deliverable_type: spec.deliverable_type,
          requires_approval: spec.requires_approval,
          input_json: {
            knowledge_query: spec.knowledge_query,
            approval_action_type: spec.approval_action_type,
            depends_on_steps: spec.depends_on_steps,
          },
          status: 'queued',
          depends_on: depTaskIds,
          idempotency_key: `${workflow.id}:${spec.step_key}`,
        })
        .select('*')
        .single();

      if (tRow) {
        stepKeyToTaskId.set(spec.step_key, tRow.id);
        tasks.push(tRow as WorkflowTask);
      }
    }

    const { data: replannedWf } = await supabase
      .from('workflows')
      .update({
        title: planned.title,
        plan_json: planned.plan,
        status: 'running',
      })
      .eq('id', workflow.id)
      .select('*')
      .single();

    if (replannedWf) workflow = replannedWf as Workflow;
  }

  // Reset eligible failed (or stale interrupted running) tasks back to queued WITHOUT touching completed tasks!
  for (const t of tasks) {
    if (t.status === 'completed' || t.status === 'waiting_approval') {
      continue;
    }
    if (onlyTaskId && t.id !== onlyTaskId && t.status !== 'queued') {
      continue;
    }
    if (
      (t.status === 'failed' && (retryFailedTasks || t.id === onlyTaskId)) ||
      t.status === 'running'
    ) {
      const { data: resetRow } = await supabase
        .from('workflow_tasks')
        .update({
          status: 'queued',
          error_code: null,
          error_message: null,
        })
        .eq('id', t.id)
        .select('*')
        .single();
      if (resetRow) {
        Object.assign(t, resetRow);
      }
    }
  }

  // Mark workflow running
  const { data: runningWf } = await supabase
    .from('workflows')
    .update({
      status: 'running',
      started_at: workflow.started_at || new Date().toISOString(),
    })
    .eq('id', workflow.id)
    .select('*')
    .single();
  if (runningWf) workflow = runningWf as Workflow;

  const ctx = await loadCompanyAndProjectContext(
    supabase,
    workflow.organization_id,
    workflow.project_id
  );

  // Execute topological waves until no more runnable queued tasks exist
  const maxWaves = tasks.length + 2;
  for (let wave = 0; wave < maxWaves; wave++) {
    const taskMap = new Map(tasks.map((t) => [t.id, t]));

    const runnableWave = tasks.filter((t) => {
      if (t.status !== 'queued') return false;
      if (onlyTaskId && t.id !== onlyTaskId) {
        // Also allow queued downstream tasks that depend on onlyTaskId once onlyTaskId succeeds
        const dependsOnTarget = t.depends_on.includes(onlyTaskId);
        if (!dependsOnTarget) return false;
      }
      // Every dependency must already be completed or waiting_approval (deliverable generated)
      return t.depends_on.every((depId) => {
        const dep = taskMap.get(depId);
        return dep && (dep.status === 'completed' || dep.status === 'waiting_approval');
      });
    });

    if (runnableWave.length === 0) break;

    // Run independent tasks in this wave concurrently!
    await Promise.all(
      runnableWave.map(async (task) => {
        const attemptNumber = (task.attempt_count ?? 0) + 1;
        const startedIso = new Date().toISOString();

        await supabase
          .from('workflow_tasks')
          .update({
            status: 'running',
            attempt_count: attemptNumber,
            started_at: startedIso,
            error_code: null,
            error_message: null,
          })
          .eq('id', task.id);

        task.status = 'running';
        task.attempt_count = attemptNumber;

        await supabase.from('activity_logs').insert({
          organization_id: workflow.organization_id,
          workflow_id: workflow.id,
          task_id: task.id,
          event_type: 'task_started',
          message: `${task.agent_role.toUpperCase()} Agent started "${task.title}" (attempt ${attemptNumber}).`,
        });

        try {
          const agentRecord = ctx.agents.find((a) => a.role_key === task.agent_role) ?? null;
          const allowedScopes = (agentRecord?.allowed_knowledge_scope?.filter(Boolean) as
            | KnowledgeTrustStatus[]
            | undefined) ?? ['approved_fact', 'imported_source', 'ai_suggestion'];

          const knowledgeQuery =
            (typeof task.input_json?.knowledge_query === 'string' &&
              task.input_json.knowledge_query) ||
            `${task.title} ${task.description}`;

          // Selective Company Brain retrieval
          const retrieved = await retrieveRelevantKnowledge({
            supabase,
            organizationId: workflow.organization_id,
            projectId: workflow.project_id,
            query: knowledgeQuery,
            allowedStatuses: allowedScopes,
            maxChunks: 4,
          });

          // Gather concise executive summaries from upstream dependencies
          const upstreamSummaries = task.depends_on
            .map((depId) => taskMap.get(depId))
            .filter((d): d is WorkflowTask => Boolean(d))
            .map((d) => ({
              stepTitle: d.title,
              agentRole: d.agent_role,
              summary:
                d.output_json?.executive_summary ||
                `Completed ${d.title} (${d.deliverable_type}).`,
            }));

          const execResult = await executeSpecialistByRole({
            role: task.agent_role,
            input: {
              workflowTitle: workflow.title,
              userObjective: workflow.user_request,
              taskTitle: task.title,
              taskDescription: task.description,
              deliverableType: task.deliverable_type,
              compactCompanySummary: ctx.compactCompanySummary,
              projectSummary: ctx.projectSummary,
              retrievedKnowledgeContext: retrieved.formattedContext,
              upstreamSummaries,
              executionMode: workflow.execution_mode,
            },
            sourcesUsed: retrieved.sources,
            runtime: {
              agentRecord,
              executionMode: workflow.execution_mode,
              simulateFailureForProvider,
            },
            customAdapters,
          });

          // Immediately persist Deliverable in Supabase
          const { data: savedDeliverable, error: delErr } = await supabase
            .from('deliverables')
            .insert({
              organization_id: workflow.organization_id,
              project_id: workflow.project_id,
              workflow_id: workflow.id,
              task_id: task.id,
              title: execResult.output.deliverable_title,
              deliverable_type: execResult.deliverableType,
              content_markdown: execResult.output.content_markdown,
              sources_json: execResult.sourcesUsed,
              status: task.requires_approval ? 'in_review' : 'draft',
            })
            .select('*')
            .single();

          if (delErr || !savedDeliverable) {
            throw new Error(delErr?.message || 'Failed to persist generated deliverable');
          }

          // Create human-in-the-loop Approval item if task requires external/founder sign-off
          let approvalId: string | undefined;
          if (task.requires_approval || execResult.output.proposed_external_draft) {
            const draftInfo = execResult.output.proposed_external_draft;
            const { data: savedApproval } = await supabase
              .from('approvals')
              .insert({
                organization_id: workflow.organization_id,
                workflow_id: workflow.id,
                task_id: task.id,
                deliverable_id: savedDeliverable.id,
                title: `Approve draft: ${execResult.output.deliverable_title}`,
                action_type:
                  draftInfo?.action_type ||
                  (typeof task.input_json?.approval_action_type === 'string'
                    ? task.input_json.approval_action_type
                    : `${task.deliverable_type}_approval`),
                action_payload: {
                  summary: draftInfo?.summary || execResult.output.executive_summary,
                  channels: draftInfo?.channels ?? [],
                  deliverable_id: savedDeliverable.id,
                  deliverable_title: savedDeliverable.title,
                  note: 'Draft only — no external publishing occurs automatically.',
                },
                status: 'pending',
              })
              .select('id')
              .single();

            approvalId = savedApproval?.id;
          }

          // Persist concise specialist output into Company Brain as an `ai_suggestion` memory
          // so subsequent workflows & agents can retrieve it without re-reading everything!
          if (execResult.output.key_decisions.length > 0 || execResult.output.executive_summary) {
            const memoryBody = [
              `Workflow: ${workflow.title}`,
              `Executive Summary: ${execResult.output.executive_summary}`,
              execResult.output.key_decisions.length > 0
                ? `Proposed Decisions:\n${execResult.output.key_decisions
                    .map((d) => `- ${d}`)
                    .join('\n')}`
                : '',
            ]
              .filter(Boolean)
              .join('\n\n');

            const contentHash = computeContentHash(memoryBody);
            const { data: existingMem } = await supabase
              .from('knowledge_items')
              .select('id')
              .eq('organization_id', workflow.organization_id)
              .eq('content_hash', contentHash)
              .maybeSingle();

            if (!existingMem) {
              const { data: memItem } = await supabase
                .from('knowledge_items')
                .insert({
                  organization_id: workflow.organization_id,
                  project_id: workflow.project_id,
                  title: `${execResult.output.deliverable_title} (Agent Summary)`,
                  item_type: 'decision',
                  source_name: `${task.agent_role} agent · ${execResult.provider}/${execResult.model}`,
                  content_text: memoryBody,
                  content_hash: contentHash,
                  extraction_status: 'ready',
                  status: 'ai_suggestion',
                  created_by: userId,
                })
                .select('id')
                .single();

              if (memItem) {
                const chunks = splitIntoChunks(memoryBody);
                if (chunks.length > 0) {
                  await supabase.from('knowledge_chunks').insert(
                    chunks.map((c) => ({
                      knowledge_item_id: memItem.id,
                      organization_id: workflow.organization_id,
                      chunk_index: c.index,
                      content: c.content,
                      content_hash: c.contentHash,
                      metadata_json: { workflow_id: workflow.id, task_id: task.id },
                    }))
                  );
                }
              }
            }
          }

          const finalTaskStatus = task.requires_approval ? 'waiting_approval' : 'completed';
          const outputPayload: WorkflowTask['output_json'] = {
            deliverable_id: savedDeliverable.id,
            approval_id: approvalId,
            executive_summary: execResult.output.executive_summary,
            key_decisions: execResult.output.key_decisions,
            assumptions_and_unknowns: execResult.output.assumptions_and_unknowns,
            sources_used: execResult.sourcesUsed,
            usage: execResult.usage,
          };

          const { data: updatedTaskRow } = await supabase
            .from('workflow_tasks')
            .update({
              status: finalTaskStatus,
              output_json: outputPayload,
              provider: execResult.provider,
              model: execResult.model,
              completed_at: new Date().toISOString(),
            })
            .eq('id', task.id)
            .select('*')
            .single();

          if (updatedTaskRow) {
            Object.assign(task, updatedTaskRow);
          }

          await supabase.from('activity_logs').insert({
            organization_id: workflow.organization_id,
            workflow_id: workflow.id,
            task_id: task.id,
            event_type: execResult.usage.fallback_used
              ? 'task_completed_with_failover'
              : 'task_completed',
            message: `${task.agent_role.toUpperCase()} Agent completed "${task.title}" via ${execResult.provider.toUpperCase()} (${execResult.model})${
              execResult.usage.fallback_used ? ' after automatic provider failover' : ''
            }.`,
            metadata_json: {
              deliverable_id: savedDeliverable.id,
              provider: execResult.provider,
              model: execResult.model,
              usage: execResult.usage,
            },
          });
        } catch (err) {
          const errorCode =
            err instanceof AIProviderError ? err.category : 'task_execution_error';
          const errorMessage =
            err instanceof Error ? err.message : 'Unexpected specialist execution failure';

          const { data: failedTaskRow } = await supabase
            .from('workflow_tasks')
            .update({
              status: 'failed',
              error_code: errorCode,
              error_message: errorMessage.slice(0, 600),
              completed_at: new Date().toISOString(),
            })
            .eq('id', task.id)
            .select('*')
            .single();

          if (failedTaskRow) {
            Object.assign(task, failedTaskRow);
          }

          await supabase.from('activity_logs').insert({
            organization_id: workflow.organization_id,
            workflow_id: workflow.id,
            task_id: task.id,
            event_type: 'task_failed',
            message: `${task.agent_role.toUpperCase()} Agent failed "${task.title}" [${errorCode}]: ${truncate(
              errorMessage,
              160
            )}`,
          });
        }
      })
    );
  }

  // Refresh latest tasks & deliverables
  const [{ data: finalTasksData }, { data: deliverablesData }] = await Promise.all([
    supabase
      .from('workflow_tasks')
      .select('*')
      .eq('workflow_id', workflow.id)
      .order('created_at', { ascending: true }),
    supabase
      .from('deliverables')
      .select('*')
      .eq('workflow_id', workflow.id)
      .order('created_at', { ascending: true }),
  ]);

  const finalTasks = ((finalTasksData as WorkflowTask[] | null) ?? []);
  const allDeliverables = ((deliverablesData as Deliverable[] | null) ?? []);

  const anyFailed = finalTasks.some((t) => t.status === 'failed');
  const anyQueuedOrRunning = finalTasks.some(
    (t) => t.status === 'queued' || t.status === 'running'
  );
  const anyWaitingApproval = finalTasks.some((t) => t.status === 'waiting_approval');

  // Aggregate token usage across coordinator + tasks
  const aggregatedUsage: TokenUsageMetadata = {
    prompt_tokens:
      (workflow.plan_json?.usage?.prompt_tokens ?? 0) +
      finalTasks.reduce((acc, t) => acc + (t.output_json?.usage?.prompt_tokens ?? 0), 0),
    completion_tokens:
      (workflow.plan_json?.usage?.completion_tokens ?? 0) +
      finalTasks.reduce((acc, t) => acc + (t.output_json?.usage?.completion_tokens ?? 0), 0),
    total_tokens:
      (workflow.plan_json?.usage?.total_tokens ?? 0) +
      finalTasks.reduce((acc, t) => acc + (t.output_json?.usage?.total_tokens ?? 0), 0),
    fallback_used: Boolean(
      workflow.plan_json?.usage?.fallback_used ||
        finalTasks.some((t) => t.output_json?.usage?.fallback_used)
    ),
  };

  let finalWorkflowStatus: Workflow['status'] = 'completed';
  if (anyFailed) {
    finalWorkflowStatus = 'failed';
  } else if (anyQueuedOrRunning) {
    finalWorkflowStatus = 'queued';
  } else if (anyWaitingApproval) {
    finalWorkflowStatus = 'waiting_approval';
  }

  // Synthesize Combined Final Executive Brief when all specialist tasks succeeded!
  let combinedSummary = buildAccurateWorkflowSummary({
    objectiveSummary: workflow.plan_json?.objective_summary || workflow.user_request,
    tasks: finalTasks.map((t) => ({
      title: t.title,
      agent_role: t.agent_role,
      status: t.status,
      executiveSummary: t.output_json?.executive_summary,
      errorMessage: t.error_message,
    })),
  });

  const existingMasterBrief = allDeliverables.find(
    (d) => d.deliverable_type === 'decision_summary' && d.task_id === null
  );

  if (!anyFailed && !anyQueuedOrRunning && finalTasks.length > 0 && !existingMasterBrief) {
    try {
      const synthesisPrompt = `Founder Request: ${workflow.user_request}

Specialist Outputs Completed:
${finalTasks
  .map(
    (t, idx) =>
      `${idx + 1}. [${t.agent_role.toUpperCase()}] ${t.title}\nExecutive Summary: ${
        t.output_json?.executive_summary || ''
      }\nKey Decisions: ${(t.output_json?.key_decisions ?? []).join('; ')}`
  )
  .join('\n\n')}

Write a crisp, executive Master Launch & Action Brief in Markdown combining all specialist outputs into:
1. ## Unified Executive Strategy
2. ## Key Decisions & Positioning Pillars
3. ## Immediate Founder Next Steps (Prioritized Checklist)
Keep it concise, practical, and free of filler.`;

      const synthesisRes = await generateText(
        {
          systemInstruction:
            'You are the CEO / Chief of Staff Agent of AGENCY OS. Combine specialist deliverables into one cohesive executive master brief.',
          prompt: synthesisPrompt,
          executionMode: 'economical',
          maxOutputTokens: 1100,
          temperature: 0.2,
          simulateFailureForProvider,
        },
        customAdapters
      );

      combinedSummary = synthesisRes.text;

      const { data: masterDeliverable } = await supabase
        .from('deliverables')
        .insert({
          organization_id: workflow.organization_id,
          project_id: workflow.project_id,
          workflow_id: workflow.id,
          task_id: null,
          title: `Master Executive Brief: ${workflow.title}`,
          deliverable_type: 'decision_summary',
          content_markdown: synthesisRes.text,
          sources_json: [],
          status: 'draft',
        })
        .select('*')
        .single();

      if (masterDeliverable) {
        allDeliverables.unshift(masterDeliverable as Deliverable);
      }

      aggregatedUsage.total_tokens =
        (aggregatedUsage.total_tokens ?? 0) + (synthesisRes.usage.total_tokens ?? 0);
    } catch {
      // Keep deterministic combinedSummary if synthesis call hits transient limit
    }
  }

  const { data: completedWf } = await supabase
    .from('workflows')
    .update({
      status: finalWorkflowStatus,
      summary: combinedSummary,
      usage_metadata: aggregatedUsage,
      completed_at:
        finalWorkflowStatus === 'completed' || finalWorkflowStatus === 'waiting_approval'
          ? new Date().toISOString()
          : null,
    })
    .eq('id', workflow.id)
    .select('*')
    .single();

  await supabase.from('activity_logs').insert({
    organization_id: workflow.organization_id,
    workflow_id: workflow.id,
    event_type: `workflow_${finalWorkflowStatus}`,
    message:
      finalWorkflowStatus === 'failed'
        ? 'Workflow paused due to a failed task. Completed tasks are saved; retry failed tasks anytime.'
        : `Workflow finished (${finalWorkflowStatus.replace('_', ' ')}) with ${allDeliverables.length} deliverables.`,
  });

  return {
    workflow: (completedWf as Workflow) ?? workflow,
    tasks: finalTasks,
    deliverables: allDeliverables,
  };
}
