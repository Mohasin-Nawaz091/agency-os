import { z } from 'zod';
import { generateStructuredOutput, type AIProviderAdapter } from '@/lib/ai';
import type {
  AIProviderName,
  AgentRecord,
  ExecutionMode,
  PlannedTaskSpec,
  WorkflowPlanJson,
} from '@/types/database';
import { CoordinatorOutputSchema } from './schemas';

export const CoordinatorInputSchema = z.object({
  userRequest: z.string().trim().min(10).max(5000),
  compactCompanySummary: z.string(),
  projectSummary: z.string().optional(),
  enabledSpecialists: z
    .array(z.enum(['research', 'product', 'marketing']))
    .min(1)
    .default(['research', 'product', 'marketing']),
  executionMode: z.enum(['economical', 'quality']).default('economical'),
});

export type CoordinatorInput = z.infer<typeof CoordinatorInputSchema>;

/**
 * Validates and sanitizes task dependency references so no task references
 * a nonexistent step, itself, or forms a cycle.
 */
export function sanitizeTaskDependencies(tasks: PlannedTaskSpec[]): PlannedTaskSpec[] {
  const seenKeys = new Set<string>();
  const normalized: PlannedTaskSpec[] = [];

  for (let idx = 0; idx < tasks.length; idx++) {
    const raw = tasks[idx];
    let stepKey = raw.step_key.toLowerCase().replace(/[^a-z0-9_-]/g, '-');
    if (!stepKey || seenKeys.has(stepKey)) {
      stepKey = `step-${idx + 1}-${raw.agent_role}`;
    }

    // Only allow dependencies on prior tasks in topological order to guarantee a strict DAG
    const validDeps = raw.depends_on_steps
      .map((d) => d.toLowerCase().replace(/[^a-z0-9_-]/g, '-'))
      .filter((d) => seenKeys.has(d) && d !== stepKey);

    // Ensure external marketing campaign outputs default to requiring founder approval
    const externalDeliverables = new Set(['social_posts', 'content_calendar']);
    const requiresApproval =
      raw.requires_approval || externalDeliverables.has(raw.deliverable_type);

    seenKeys.add(stepKey);
    normalized.push({
      ...raw,
      step_key: stepKey,
      depends_on_steps: Array.from(new Set(validDeps)),
      requires_approval: requiresApproval,
      approval_action_type: requiresApproval
        ? raw.approval_action_type || `${raw.deliverable_type}_review`
        : undefined,
    });
  }

  return normalized;
}

export async function runCoordinatorAgent(
  rawInput: CoordinatorInput,
  options?: {
    coordinatorRecord?: AgentRecord | null;
    simulateFailureForProvider?: AIProviderName;
    customAdapters?: Record<AIProviderName, AIProviderAdapter>;
  }
): Promise<{
  title: string;
  plan: WorkflowPlanJson;
}> {
  const input = CoordinatorInputSchema.parse(rawInput);
  const record = options?.coordinatorRecord;

  const customInstructions = record?.instructions?.trim()
    ? `\nWorkspace Coordinator Guidance:\n${record.instructions.trim()}`
    : '';

  const systemInstruction = `You are the Chief of Staff (Coordinator Agent) for AGENCY OS.
Your responsibility is to translate a founder's business objective into a concise, non-redundant execution plan for enabled specialist agents.

Enabled specialist roles you may assign: ${input.enabledSpecialists.join(', ')}.

Specialist Capabilities & Allowed deliverable_type values:
- "research": Market, customer, and competitor research -> deliverable_type: "research_report"
- "product": Business strategy, product/service architecture, briefs, PRDs, SRS, user stories & tasks -> deliverable_type: "business_strategy" | "project_brief" | "prd" | "srs" | "user_stories" | "decision_summary"
- "marketing": Brand positioning, messaging, launch strategy, content calendars, social post drafts -> deliverable_type: "marketing_strategy" | "content_calendar" | "social_posts"

Planning Rules:
1. Create between 2 and 4 high-leverage tasks (never exceed 5 tasks).
2. Do NOT ask multiple agents to repeat the same market research.
3. Order tasks topologically: foundational research first (depends_on_steps: []), then strategy/product or positioning tasks that depend on earlier step_key values, and independent downstream tasks with shared dependencies so they can run in parallel.
4. Set requires_approval: true for any external-facing social post drafts, content calendars, or public launch campaigns.
5. Write a focused knowledge_query (3-12 keywords) per task so each specialist retrieves only relevant Company Brain chunks.${customInstructions}`;

  const prompt = `Founder Objective:
${input.userRequest}

Company Context Summary:
${input.compactCompanySummary}
${input.projectSummary ? `\nActive Project Context:\n${input.projectSummary}` : ''}

Produce the execution plan strictly using enabled specialists (${input.enabledSpecialists.join(
    ', '
  )}).`;

  const schemaDescription = `{
  "workflow_title": "Concise 4-10 word workflow title",
  "objective_summary": "1-2 sentence summary of the business goal and expected outcomes",
  "tasks": [
    {
      "step_key": "step_1_research",
      "agent_role": "research" | "product" | "marketing",
      "title": "Clear task title",
      "description": "Specific instructions and scope for this specialist",
      "deliverable_type": "research_report" | "business_strategy" | "project_brief" | "prd" | "srs" | "user_stories" | "marketing_strategy" | "social_posts" | "content_calendar" | "decision_summary",
      "requires_approval": boolean,
      "approval_action_type": "optional string e.g. linkedin_campaign_draft",
      "depends_on_steps": ["prior_step_key"],
      "knowledge_query": "targeted search keywords for Company Brain"
    }
  ]
}`;

  // Use economical routing tier for planning unless explicitly overridden on the agent record
  const planningMode: ExecutionMode =
    record?.model && record.model !== 'auto' ? input.executionMode : 'economical';

  const result = await generateStructuredOutput(
    {
      systemInstruction,
      prompt,
      schema: CoordinatorOutputSchema,
      schemaDescription,
      executionMode: planningMode,
      preferredProvider:
        record?.provider && record.provider !== 'auto' ? record.provider : 'auto',
      preferredModel: record?.model && record.model !== 'auto' ? record.model : undefined,
      maxOutputTokens: Math.min(record?.max_output_tokens ?? 1200, 1600),
      temperature: 0.2,
      simulateFailureForProvider: options?.simulateFailureForProvider,
    },
    options?.customAdapters
  );

  // Filter strictly to enabled specialists (fallback to first enabled specialist if needed)
  const allowedSet = new Set(input.enabledSpecialists);
  const filteredTasks: PlannedTaskSpec[] = result.data.tasks.map((t) => ({
    ...t,
    agent_role: allowedSet.has(t.agent_role) ? t.agent_role : input.enabledSpecialists[0],
  }));

  const sanitizedTasks = sanitizeTaskDependencies(filteredTasks);
  const selectedSpecialists = Array.from(new Set(sanitizedTasks.map((t) => t.agent_role)));

  return {
    title: result.data.workflow_title,
    plan: {
      objective_summary: result.data.objective_summary,
      execution_mode: input.executionMode,
      selected_specialists: selectedSpecialists,
      tasks: sanitizedTasks,
      coordinator_provider: result.provider,
      coordinator_model: result.model,
      usage: result.usage,
    },
  };
}

/**
 * Deterministic, zero-token workflow outcome synthesizer so status reporting
 * never hallucinates completion when a task failed or awaits approval.
 */
export function buildAccurateWorkflowSummary(params: {
  objectiveSummary: string;
  tasks: Array<{
    title: string;
    agent_role: string;
    status: string;
    executiveSummary?: string;
    errorMessage?: string | null;
  }>;
}): string {
  const completed = params.tasks.filter(
    (t) => t.status === 'completed' || t.status === 'waiting_approval'
  );
  const failed = params.tasks.filter((t) => t.status === 'failed');
  const waitingApproval = params.tasks.filter((t) => t.status === 'waiting_approval');

  const lines: string[] = [
    `**Objective:** ${params.objectiveSummary}`,
    `**Execution Status:** ${completed.length}/${params.tasks.length} specialist tasks produced deliverables${
      waitingApproval.length > 0 ? ` (${waitingApproval.length} queued for founder approval)` : ''
    }${failed.length > 0 ? `, ${failed.length} failed` : ''}.`,
  ];

  for (const t of completed) {
    if (t.executiveSummary) {
      lines.push(`- **${t.title}** (${t.agent_role}): ${t.executiveSummary}`);
    }
  }

  for (const f of failed) {
    lines.push(
      `- **${f.title}** (${f.agent_role}) — FAILED: ${
        f.errorMessage || 'Task encountered an execution error and can be retried.'
      }`
    );
  }

  return lines.join('\n');
}
