'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  AlertCircle,
  ArrowLeft,
  BookmarkPlus,
  Brain,
  Check,
  Clock,
  Copy,
  Download,
  ExternalLink,
  FileText,
  Loader2,
  Play,
  RotateCcw,
  ShieldAlert,
  Sparkles,
  XCircle,
} from 'lucide-react';
import { MarkdownView } from '@/components/ui/markdown-view';
import { DeliverableTypeLabel, StatusBadge } from '@/components/ui/primitives';
import { useToast } from '@/components/ui/toast';
import { createSupabaseBrowserClient } from '@/lib/supabase/client';
import { formatRelativeTime } from '@/lib/utils';
import type {
  ActivityLog,
  ApprovalItem,
  Deliverable,
  Workflow,
  WorkflowTask,
} from '@/types/database';

interface WorkflowDetailClientProps {
  initialWorkflow: Workflow;
  initialTasks: WorkflowTask[];
  initialDeliverables: Deliverable[];
  initialApprovals: ApprovalItem[];
  initialLogs: ActivityLog[];
}

const AGENT_ROLE_LABELS: Record<string, string> = {
  coordinator: 'CEO / Chief of Staff Agent',
  research: 'Research Specialist Agent',
  product: 'Product & Strategy Agent',
  marketing: 'Marketing & Growth Agent',
};

export function WorkflowDetailClient({
  initialWorkflow,
  initialTasks,
  initialDeliverables,
  initialApprovals,
  initialLogs,
}: WorkflowDetailClientProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { toast } = useToast();

  const [workflow, setWorkflow] = useState<Workflow>(initialWorkflow);
  const [tasks, setTasks] = useState<WorkflowTask[]>(initialTasks);
  const [deliverables, setDeliverables] = useState<Deliverable[]>(initialDeliverables);
  const [approvals, setApprovals] = useState<ApprovalItem[]>(initialApprovals);
  const [logs, setLogs] = useState<ActivityLog[]>(initialLogs);

  const [executing, setExecuting] = useState(false);
  const [retryingTaskId, setRetryingTaskId] = useState<string | null>(null);
  const [selectedDeliverableId, setSelectedDeliverableId] = useState<string | null>(
    initialDeliverables[0]?.id ?? null
  );
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [savingMemoryId, setSavingMemoryId] = useState<string | null>(null);

  const autoStartedRef = useRef(false);

  const refreshState = useCallback(async () => {
    try {
      const res = await fetch(`/api/workflows/${workflow.id}`, { cache: 'no-store' });
      if (!res.ok) return;
      const data = await res.json();
      if (data.workflow) setWorkflow(data.workflow);
      if (data.tasks) setTasks(data.tasks);
      if (data.deliverables) {
        setDeliverables(data.deliverables);
        setSelectedDeliverableId((prev) => prev || data.deliverables[0]?.id || null);
      }
      if (data.approvals) setApprovals(data.approvals);
      if (data.activityLogs) setLogs(data.activityLogs);
    } catch {
      // ignore transient network refresh errors
    }
  }, [workflow.id]);

  // Supabase Realtime subscription for live zero-polling status updates
  useEffect(() => {
    const supabase = createSupabaseBrowserClient();
    if (!supabase) return;

    const channel = supabase
      .channel(`workflow-live-${workflow.id}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'workflows',
          filter: `id=eq.${workflow.id}`,
        },
        (payload) => {
          if (payload.new && typeof payload.new === 'object') {
            setWorkflow(payload.new as Workflow);
          }
        }
      )
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'workflow_tasks',
          filter: `workflow_id=eq.${workflow.id}`,
        },
        () => {
          void refreshState();
        }
      )
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'deliverables',
          filter: `workflow_id=eq.${workflow.id}`,
        },
        () => {
          void refreshState();
        }
      )
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'activity_logs',
          filter: `workflow_id=eq.${workflow.id}`,
        },
        () => {
          void refreshState();
        }
      )
      .subscribe();

    return () => {
      void supabase.removeChannel(channel);
    };
  }, [workflow.id, refreshState]);

  const runWorkflowExecution = useCallback(async () => {
    if (executing) return;
    setExecuting(true);
    try {
      const res = await fetch(`/api/workflows/${workflow.id}/execute`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ retryFailedTasks: true }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Execution encountered an error');
      }
      if (data.workflow) setWorkflow(data.workflow);
      if (data.tasks) setTasks(data.tasks);
      if (data.deliverables) {
        setDeliverables(data.deliverables);
        if (data.deliverables.length > 0) {
          setSelectedDeliverableId(data.deliverables[0].id);
        }
      }
      await refreshState();

      if (data.workflow?.status === 'failed') {
        toast({
          title: 'Workflow partially completed',
          description: 'Completed tasks are saved. You can retry only the failed task below.',
          variant: 'error',
        });
      } else {
        toast({
          title: 'All specialist agents finished',
          description: `Generated ${data.deliverables?.length ?? 0} persisted deliverables.`,
          variant: 'success',
        });
      }
    } catch (err) {
      toast({
        title: 'Execution error',
        description: err instanceof Error ? err.message : 'Unexpected failure',
        variant: 'error',
      });
      await refreshState();
    } finally {
      setExecuting(false);
    }
  }, [executing, refreshState, toast, workflow.id]);

  // Auto-run once when navigated from Command Center with ?autorun=1
  useEffect(() => {
    const shouldAutorun = searchParams.get('autorun') === '1';
    const hasPendingOrFailed =
      tasks.some((t) => t.status === 'queued' || t.status === 'failed') ||
      (tasks.length === 0 && workflow.status !== 'completed');

    if (shouldAutorun && hasPendingOrFailed && !autoStartedRef.current) {
      autoStartedRef.current = true;
      // Clean URL parameter without triggering navigation reload
      router.replace(`/app/workflows/${workflow.id}`, { scroll: false });
      void runWorkflowExecution();
    }
  }, [router, runWorkflowExecution, searchParams, tasks, workflow.id, workflow.status]);

  async function handleRetrySingleTask(taskId: string) {
    setRetryingTaskId(taskId);
    try {
      const res = await fetch(`/api/workflows/${workflow.id}/tasks/${taskId}/retry`, {
        method: 'POST',
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Task retry failed');
      }
      await refreshState();
      toast({
        title: 'Task retried cleanly',
        description: 'Previously completed specialist tasks were preserved without rerunning.',
        variant: 'success',
      });
    } catch (err) {
      toast({
        title: 'Retry failed',
        description: err instanceof Error ? err.message : 'Unexpected error',
        variant: 'error',
      });
    } finally {
      setRetryingTaskId(null);
    }
  }

  async function handleCancelWorkflow() {
    const res = await fetch(`/api/workflows/${workflow.id}/cancel`, { method: 'POST' });
    if (res.ok) {
      await refreshState();
      toast({
        title: 'Workflow cancelled',
        description: 'Completed deliverables remain saved.',
        variant: 'info',
      });
    }
  }

  async function handleCopyMarkdown(id: string, markdown: string) {
    await navigator.clipboard.writeText(markdown);
    setCopiedId(id);
    toast({ title: 'Copied Markdown to clipboard', variant: 'success' });
    setTimeout(() => setCopiedId(null), 2000);
  }

  function handleDownloadMarkdown(title: string, markdown: string) {
    const blob = new Blob([markdown], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.md`;
    a.click();
    URL.revokeObjectURL(url);
  }

  async function handlePromoteToVerifiedMemory(del: Deliverable) {
    setSavingMemoryId(del.id);
    try {
      const res = await fetch('/api/knowledge', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          organizationId: workflow.organization_id,
          projectId: workflow.project_id,
          title: `Approved Decision: ${del.title}`,
          itemType: 'decision',
          status: 'approved_fact',
          sourceName: `Workflow: ${workflow.title}`,
          contentText: del.content_markdown.slice(0, 8000),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not save to Company Brain');
      toast({
        title: 'Saved as Verified Company Fact',
        description: 'Future workflows will retrieve this decision selectively.',
        variant: 'success',
      });
    } catch (err) {
      toast({
        title: 'Could not save to Company Brain',
        description: err instanceof Error ? err.message : 'Unexpected error',
        variant: 'error',
      });
    } finally {
      setSavingMemoryId(null);
    }
  }

  const activeDeliverable = useMemo(
    () =>
      deliverables.find((d) => d.id === selectedDeliverableId) ?? deliverables[0] ?? null,
    [deliverables, selectedDeliverableId]
  );

  const completedCount = tasks.filter(
    (t) => t.status === 'completed' || t.status === 'waiting_approval'
  ).length;

  const canResumeOrExecute =
    !executing &&
    workflow.status !== 'cancelled' &&
    (tasks.length === 0 ||
      tasks.some((t) => t.status === 'queued' || t.status === 'failed'));

  return (
    <div className="space-y-6">
      {/* Breadcrumb & Header */}
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
        <div className="space-y-1.5 min-w-0">
          <Link
            href="/app/workflows"
            className="inline-flex items-center gap-1.5 text-xs text-ink-muted hover:text-ink"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            All Workflows
          </Link>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-xl font-semibold tracking-tight text-ink">{workflow.title}</h1>
            <StatusBadge status={workflow.status} />
            {executing && (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-blue-50 border border-blue-200 text-blue-700 text-xs font-medium">
                <Loader2 className="w-3 h-3 animate-spin" />
                Specialists Executing…
              </span>
            )}
          </div>
          <p className="text-xs text-ink-secondary leading-relaxed max-w-3xl">
            <strong className="text-ink">Founder Objective:</strong> {workflow.user_request}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {canResumeOrExecute && (
            <button
              type="button"
              onClick={runWorkflowExecution}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md bg-accent text-white text-xs font-semibold hover:bg-accent-hover shadow-subtle"
            >
              {workflow.status === 'failed' ? (
                <>
                  <RotateCcw className="w-3.5 h-3.5" />
                  Resume &amp; Retry Failed Tasks
                </>
              ) : (
                <>
                  <Play className="w-3.5 h-3.5" />
                  Run Pending Tasks
                </>
              )}
            </button>
          )}
          {(workflow.status === 'queued' || workflow.status === 'running') && (
            <button
              type="button"
              onClick={handleCancelWorkflow}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-md border border-line bg-canvas text-xs font-medium text-ink-secondary hover:text-red-600"
            >
              <XCircle className="w-3.5 h-3.5" />
              Cancel
            </button>
          )}
        </div>
      </div>

      {/* Execution Metadata Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="bg-canvas border border-line rounded-lg p-3">
          <p className="text-[11px] text-ink-muted">Specialist Progress</p>
          <p className="text-sm font-semibold text-ink mt-0.5">
            {completedCount} / {tasks.length} Tasks Done
          </p>
        </div>
        <div className="bg-canvas border border-line rounded-lg p-3">
          <p className="text-[11px] text-ink-muted">CEO Orchestrator</p>
          <p className="text-sm font-semibold text-ink mt-0.5 truncate">
            {workflow.plan_json?.coordinator_provider
              ? `${workflow.plan_json.coordinator_provider.toUpperCase()} · ${workflow.plan_json.coordinator_model}`
              : 'Pending'}
          </p>
        </div>
        <div className="bg-canvas border border-line rounded-lg p-3">
          <p className="text-[11px] text-ink-muted">Deliverables Saved</p>
          <p className="text-sm font-semibold text-ink mt-0.5">
            {deliverables.length} Documents
          </p>
        </div>
        <div className="bg-canvas border border-line rounded-lg p-3">
          <p className="text-[11px] text-ink-muted">Token Usage &amp; Failover</p>
          <p className="text-sm font-semibold text-ink mt-0.5">
            {workflow.usage_metadata?.total_tokens
              ? `${workflow.usage_metadata.total_tokens.toLocaleString()} tok`
              : 'Bounded'}{' '}
            {workflow.usage_metadata?.fallback_used && (
              <span className="text-[10px] text-amber-700 font-medium">(Failover Used)</span>
            )}
          </p>
        </div>
      </div>

      {/* Combined Final Executive Brief (Synthesized Result) */}
      {workflow.summary && (
        <section className="bg-canvas border border-accent-border rounded-lg p-5 shadow-card">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 mb-3 border-b border-line">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-accent" />
              <h2 className="text-sm font-semibold text-ink">
                Combined Executive Result (CEO Orchestrator Synthesis)
              </h2>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => handleCopyMarkdown('master-summary', workflow.summary!)}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-line bg-canvas-subtle hover:bg-canvas-muted text-xs font-medium text-ink"
              >
                {copiedId === 'master-summary' ? (
                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                ) : (
                  <Copy className="w-3.5 h-3.5" />
                )}
                Copy Result
              </button>
              <button
                type="button"
                onClick={() =>
                  handleDownloadMarkdown(`${workflow.title}-executive-brief`, workflow.summary!)
                }
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-line bg-canvas-subtle hover:bg-canvas-muted text-xs font-medium text-ink"
              >
                <Download className="w-3.5 h-3.5" />
                Export .md
              </button>
            </div>
          </div>
          <MarkdownView content={workflow.summary} />
        </section>
      )}

      {/* Specialist Tasks & Deliverables Split View */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Task Execution Pipeline (5 cols) */}
        <section className="lg:col-span-5 space-y-3">
          <h2 className="text-sm font-semibold text-ink">
            Specialist Agent Execution Plan ({tasks.length})
          </h2>

          {tasks.map((task, idx) => {
            const linkedDel = deliverables.find((d) => d.task_id === task.id);
            const sourcesUsed = task.output_json?.sources_used ?? [];
            const isRetrying = retryingTaskId === task.id;

            return (
              <div
                key={task.id}
                className="bg-canvas border border-line rounded-lg p-4 shadow-subtle space-y-2.5"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="text-[10px] font-mono uppercase tracking-wider text-accent font-semibold">
                      Step {idx + 1} · {AGENT_ROLE_LABELS[task.agent_role] || task.agent_role}
                    </span>
                    <h3 className="text-xs font-semibold text-ink mt-0.5">{task.title}</h3>
                  </div>
                  <StatusBadge status={task.status} className="shrink-0" />
                </div>

                <p className="text-xs text-ink-secondary leading-relaxed">{task.description}</p>

                {/* Provider, Model & Token Metadata */}
                <div className="flex flex-wrap items-center gap-2 text-[11px] text-ink-muted pt-1">
                  <span className="px-1.5 py-0.5 rounded bg-canvas-subtle border border-line">
                    Output: {DeliverableTypeLabel(task.deliverable_type)}
                  </span>
                  {task.provider && (
                    <span className="px-1.5 py-0.5 rounded bg-canvas-subtle border border-line font-mono">
                      {task.provider.toUpperCase()} · {task.model}
                    </span>
                  )}
                  {task.output_json?.usage?.total_tokens ? (
                    <span>{task.output_json.usage.total_tokens} tok</span>
                  ) : null}
                  {task.attempt_count > 1 && <span>Attempt #{task.attempt_count}</span>}
                </div>

                {/* Retrieved Company Brain Sources Citation Pill */}
                {sourcesUsed.length > 0 && (
                  <div className="pt-1 flex flex-wrap items-center gap-1.5">
                    <Brain className="w-3 h-3 text-accent shrink-0" />
                    <span className="text-[11px] text-ink-muted">Brain context used:</span>
                    {sourcesUsed.map((s, sIdx) => (
                      <span
                        key={`${s.knowledge_item_id}-${sIdx}`}
                        className="px-1.5 py-0.2 rounded bg-accent-subtle border border-accent-border text-[10px] text-accent font-medium truncate max-w-[180px]"
                        title={`${s.title} (${s.trust_status})`}
                      >
                        {s.title}
                      </span>
                    ))}
                  </div>
                )}

                {/* Failure Error + Single-Task Retry */}
                {task.status === 'failed' && (
                  <div className="p-2.5 rounded-md bg-red-50 border border-red-200 text-xs text-red-800 space-y-2">
                    <div className="flex items-start gap-2">
                      <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                      <div className="min-w-0">
                        <p className="font-semibold">
                          Error ({task.error_code || 'execution_error'})
                        </p>
                        <p className="text-[11px] mt-0.5 break-words">{task.error_message}</p>
                      </div>
                    </div>
                    <button
                      type="button"
                      disabled={isRetrying || executing}
                      onClick={() => handleRetrySingleTask(task.id)}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-red-600 text-white text-xs font-medium hover:bg-red-700 disabled:opacity-50"
                    >
                      {isRetrying ? (
                        <>
                          <Loader2 className="w-3 h-3 animate-spin" />
                          Retrying Task…
                        </>
                      ) : (
                        <>
                          <RotateCcw className="w-3 h-3" />
                          Retry Only This Task
                        </>
                      )}
                    </button>
                  </div>
                )}

                {/* Link to Deliverable */}
                {linkedDel && (
                  <div className="pt-2 border-t border-line-subtle flex items-center justify-between">
                    <button
                      type="button"
                      onClick={() => setSelectedDeliverableId(linkedDel.id)}
                      className="text-xs font-medium text-accent hover:underline inline-flex items-center gap-1"
                    >
                      <FileText className="w-3.5 h-3.5" />
                      View Deliverable in Pane
                    </button>
                    <Link
                      href={`/app/deliverables/${linkedDel.id}`}
                      className="text-[11px] text-ink-muted hover:text-ink inline-flex items-center gap-1"
                    >
                      Full Editor <ExternalLink className="w-3 h-3" />
                    </Link>
                  </div>
                )}
              </div>
            );
          })}

          {/* Pending Approvals Box */}
          {approvals.length > 0 && (
            <div className="bg-amber-50/60 border border-amber-200 rounded-lg p-4 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-amber-950 flex items-center gap-1.5">
                  <ShieldAlert className="w-4 h-4 text-amber-700" />
                  External Campaign Drafts Queued ({approvals.length})
                </span>
                <Link
                  href="/app/approvals"
                  className="text-xs font-medium text-accent hover:underline"
                >
                  Review in Approval Center →
                </Link>
              </div>
              <p className="text-[11px] text-amber-900/80">
                External posts and campaigns remain safe drafts until you review and approve them.
              </p>
            </div>
          )}

          {/* Live Activity Feed */}
          <div className="bg-canvas border border-line rounded-lg p-4">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-ink-secondary mb-3 flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5" />
              Execution Activity Log
            </h3>
            <ol className="space-y-2.5 max-h-64 overflow-y-auto">
              {logs.map((log) => (
                <li key={log.id} className="text-xs border-l-2 border-line pl-2.5">
                  <p className="text-ink leading-snug">{log.message}</p>
                  <p className="text-[10px] text-ink-muted">{formatRelativeTime(log.created_at)}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* Right: Generated Deliverables Reader & Exporter (7 cols) */}
        <section className="lg:col-span-7 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-ink">
              Generated Deliverables ({deliverables.length})
            </h2>
            {activeDeliverable && (
              <Link
                href={`/app/deliverables/${activeDeliverable.id}`}
                className="text-xs text-accent hover:underline"
              >
                Open in Deliverable Editor →
              </Link>
            )}
          </div>

          {deliverables.length === 0 ? (
            <div className="bg-canvas border border-dashed border-line rounded-lg p-12 text-center">
              {executing ? (
                <div className="flex flex-col items-center gap-2">
                  <Loader2 className="w-5 h-5 text-accent animate-spin" />
                  <p className="text-xs font-medium text-ink">
                    Specialist agents are generating structured deliverables…
                  </p>
                  <p className="text-[11px] text-ink-muted">
                    Each deliverable appears here immediately as its specialist agent finishes.
                  </p>
                </div>
              ) : (
                <p className="text-xs text-ink-muted">
                  No deliverables saved yet. Click &ldquo;Run Pending Tasks&rdquo; above to execute
                  the plan.
                </p>
              )}
            </div>
          ) : (
            <div className="bg-canvas border border-line rounded-lg shadow-subtle overflow-hidden">
              {/* Deliverable Selector Tabs */}
              <div className="border-b border-line bg-canvas-subtle px-3 py-2 flex items-center gap-1.5 overflow-x-auto">
                {deliverables.map((del) => (
                  <button
                    key={del.id}
                    type="button"
                    onClick={() => setSelectedDeliverableId(del.id)}
                    className={`px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap transition-colors ${
                      activeDeliverable?.id === del.id
                        ? 'bg-canvas text-ink border border-line shadow-subtle'
                        : 'text-ink-secondary hover:text-ink'
                    }`}
                  >
                    {DeliverableTypeLabel(del.deliverable_type)}
                  </button>
                ))}
              </div>

              {activeDeliverable && (
                <div className="p-5 space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 pb-3 border-b border-line-subtle">
                    <div>
                      <div className="flex items-center gap-2">
                        <StatusBadge status={activeDeliverable.status} />
                        <span className="text-[11px] text-ink-muted">
                          {DeliverableTypeLabel(activeDeliverable.deliverable_type)}
                        </span>
                      </div>
                      <h3 className="text-base font-semibold text-ink mt-1">
                        {activeDeliverable.title}
                      </h3>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() =>
                          handleCopyMarkdown(
                            activeDeliverable.id,
                            activeDeliverable.content_markdown
                          )
                        }
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded border border-line bg-canvas hover:bg-canvas-subtle text-xs font-medium text-ink"
                      >
                        {copiedId === activeDeliverable.id ? (
                          <Check className="w-3.5 h-3.5 text-emerald-600" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" />
                        )}
                        Copy
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          handleDownloadMarkdown(
                            activeDeliverable.title,
                            activeDeliverable.content_markdown
                          )
                        }
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded border border-line bg-canvas hover:bg-canvas-subtle text-xs font-medium text-ink"
                      >
                        <Download className="w-3.5 h-3.5" />
                        Export .md
                      </button>
                      <button
                        type="button"
                        disabled={savingMemoryId === activeDeliverable.id}
                        onClick={() => handlePromoteToVerifiedMemory(activeDeliverable)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded bg-ink text-white text-xs font-medium hover:bg-ink/90 disabled:opacity-50"
                      >
                        <BookmarkPlus className="w-3.5 h-3.5" />
                        Save to Brain
                      </button>
                    </div>
                  </div>

                  {/* Sources Used Banner */}
                  {Array.isArray(activeDeliverable.sources_json) &&
                    activeDeliverable.sources_json.length > 0 && (
                      <div className="p-2.5 rounded-md bg-canvas-subtle border border-line text-xs flex flex-wrap items-center gap-2">
                        <span className="font-medium text-ink flex items-center gap-1">
                          <Brain className="w-3.5 h-3.5 text-accent" />
                          Sources cited:
                        </span>
                        {activeDeliverable.sources_json.map((src, i) => (
                          <span
                            key={i}
                            className="px-2 py-0.5 rounded bg-canvas border border-line text-[11px] text-ink-secondary"
                          >
                            {src.title} ({src.trust_status.replace('_', ' ')})
                          </span>
                        ))}
                      </div>
                    )}

                  <MarkdownView content={activeDeliverable.content_markdown} />
                </div>
              )}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
