'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  AlertTriangle,
  ArrowRight,
  Brain,
  CheckCircle2,
  CheckSquare,
  Clock,
  FileText,
  GitBranch,
  Loader2,
  Play,
  RotateCcw,
  Sparkles,
  Users,
  Zap,
} from 'lucide-react';
import { DeliverableTypeLabel, EmptyState, StatusBadge } from '@/components/ui/primitives';
import { useToast } from '@/components/ui/toast';
import { formatRelativeTime, truncate } from '@/lib/utils';
import type {
  ActivityLog,
  AgentRecord,
  ApprovalItem,
  Deliverable,
  ExecutionMode,
  Project,
  Workflow,
} from '@/types/database';

const EXAMPLE_OBJECTIVES = [
  {
    label: 'Pakistan Agency Launch (Acceptance Test)',
    prompt:
      'Help me launch a digital marketing agency in Pakistan targeting small businesses. Research the market, define our positioning, create our service packages and prepare a 7-day LinkedIn marketing campaign.',
  },
  {
    label: 'Product PRD & Sprint Plan',
    prompt:
      'We are building a client portal for our software agency to track milestones and approvals. Research competitor client portals, write a focused PRD with user stories and acceptance criteria, and draft our client announcement.',
  },
  {
    label: 'Q1 B2B Growth Strategy',
    prompt:
      'Analyze our current agency positioning in the B2B SaaS design market, identify 3 underserved niches, define a retainer service package, and build a 2-week founder content calendar.',
  },
];

export interface CommandCenterProps {
  organizationId: string | null;
  organizationName: string | null;
  companyProfileComplete: boolean;
  knowledgeCount: number;
  projects: Project[];
  agents: AgentRecord[];
  workflows: Workflow[];
  deliverables: Deliverable[];
  pendingApprovals: ApprovalItem[];
  activityLogs: ActivityLog[];
  configuredProviders: string[];
  supabaseConfigured: boolean;
}

export function CommandCenterClient({
  organizationId,
  organizationName,
  companyProfileComplete,
  knowledgeCount,
  projects,
  agents,
  workflows,
  deliverables,
  pendingApprovals,
  activityLogs,
  configuredProviders,
  supabaseConfigured,
}: CommandCenterProps) {
  const router = useRouter();
  const { toast } = useToast();

  const [objective, setObjective] = useState('');
  const [projectId, setProjectId] = useState<string>('');
  const [executionMode, setExecutionMode] = useState<ExecutionMode>('economical');
  const [submitting, setSubmitting] = useState(false);
  const [resumingId, setResumingId] = useState<string | null>(null);
  const [draftNonce, setDraftNonce] = useState(() =>
    typeof crypto !== 'undefined' && 'randomUUID' in crypto
      ? crypto.randomUUID()
      : `${Date.now()}-${Math.random().toString(36).slice(2)}`
  );

  const interruptedWorkflows = useMemo(
    () =>
      workflows.filter(
        (w) => w.status === 'failed' || w.status === 'queued' || w.status === 'running'
      ),
    [workflows]
  );

  async function handleSubmitObjective(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = objective.trim();
    if (trimmed.length < 12) {
      toast({
        title: 'Objective is too brief',
        description: 'Describe what you want your AI workforce to research, build, or plan.',
        variant: 'error',
      });
      return;
    }

    if (!supabaseConfigured || !organizationId) {
      toast({
        title: 'Workspace setup required',
        description:
          'Connect Supabase and sign in to create a persistent organization workspace first.',
        variant: 'error',
      });
      return;
    }

    if (configuredProviders.length === 0) {
      toast({
        title: 'No AI provider configured',
        description:
          'Add GEMINI_API_KEY or OPENAI_API_KEY to your server environment variables.',
        variant: 'error',
      });
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/workflows', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          organizationId,
          projectId: projectId || null,
          userRequest: trimmed,
          executionMode,
          idempotencyKey: `wf-${organizationId}-${draftNonce}`,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to create workflow');
      }

      toast({
        title: 'Workflow persisted & coordinator dispatched',
        description: 'Opening live workflow execution monitor…',
        variant: 'success',
      });

      setObjective('');
      setDraftNonce(
        typeof crypto !== 'undefined' && 'randomUUID' in crypto
          ? crypto.randomUUID()
          : `${Date.now()}`
      );
      router.push(`/app/workflows/${data.workflow.id}?autorun=1`);
    } catch (err) {
      toast({
        title: 'Could not launch workflow',
        description: err instanceof Error ? err.message : 'Unexpected server error',
        variant: 'error',
      });
    } finally {
      setSubmitting(false);
    }
  }

  async function handleResumeWorkflow(workflowId: string) {
    setResumingId(workflowId);
    router.push(`/app/workflows/${workflowId}?autorun=1`);
  }

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-ink">
            Founder Command Center
          </h1>
          <p className="text-xs text-ink-secondary mt-0.5">
            {organizationName
              ? `${organizationName} · Coordinated specialist agents grounded in your Company Brain`
              : 'Assign high-level business objectives to your coordinated AI workforce'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          <Link
            href="/app/knowledge"
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border border-line bg-canvas hover:bg-canvas-subtle text-ink-secondary hover:text-ink transition-colors"
          >
            <Brain className="w-3.5 h-3.5 text-accent" />
            <span>Brain: {knowledgeCount} items</span>
            {!companyProfileComplete && (
              <span className="ml-1 px-1.5 py-0.2 rounded bg-amber-100 text-amber-800 text-[10px] font-medium">
                Add Profile
              </span>
            )}
          </Link>
          <Link
            href="/app/agents"
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border border-line bg-canvas hover:bg-canvas-subtle text-ink-secondary hover:text-ink transition-colors"
          >
            <Users className="w-3.5 h-3.5 text-ink-muted" />
            <span>{agents.filter((a) => a.is_enabled).length} Agents Active</span>
          </Link>
        </div>
      </div>

      {/* Command Composer Card */}
      <section
        aria-label="Objective command composer"
        className="bg-canvas border border-line rounded-lg p-4 sm:p-5 shadow-card"
      >
        <form onSubmit={handleSubmitObjective} className="space-y-3.5">
          <div className="flex items-center justify-between gap-2">
            <label
              htmlFor="founder-objective"
              className="text-xs font-semibold uppercase tracking-wider text-ink-secondary flex items-center gap-1.5"
            >
              <Sparkles className="w-3.5 h-3.5 text-accent" />
              New Business Objective
            </label>
            <span className="text-[11px] text-ink-muted">
              Coordinator plans &amp; delegates to Research, Product &amp; Marketing
            </span>
          </div>

          <textarea
            id="founder-objective"
            rows={4}
            value={objective}
            onChange={(e) => setObjective(e.target.value)}
            disabled={submitting}
            placeholder="Example: Research the B2B ecommerce market in MENA, craft our agency positioning and service tiers, produce a client onboarding PRD, and draft a 7-day LinkedIn launch campaign…"
            className="w-full rounded-md border border-line bg-canvas px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-muted focus:border-accent transition-colors resize-y"
          />

          {/* Preset Prompt Pills */}
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] text-ink-muted mr-1">Templates:</span>
            {EXAMPLE_OBJECTIVES.map((preset) => (
              <button
                key={preset.label}
                type="button"
                onClick={() => setObjective(preset.prompt)}
                className="px-2.5 py-1 rounded-md bg-canvas-subtle hover:bg-canvas-muted border border-line text-[11px] text-ink-secondary hover:text-ink transition-colors"
              >
                {preset.label}
              </button>
            ))}
          </div>

          {/* Controls Bar */}
          <div className="pt-2 border-t border-line-subtle flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2.5">
              {/* Project Scope Selector */}
              <div className="flex items-center gap-1.5">
                <label htmlFor="composer-project" className="text-xs text-ink-muted">
                  Project:
                </label>
                <select
                  id="composer-project"
                  value={projectId}
                  onChange={(e) => setProjectId(e.target.value)}
                  className="rounded-md border border-line bg-canvas px-2.5 py-1.5 text-xs text-ink"
                >
                  <option value="">General Organization Scope</option>
                  {projects.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Economical vs Quality Mode Selector */}
              <div
                role="group"
                aria-label="Execution token budget mode"
                className="inline-flex rounded-md border border-line bg-canvas-subtle p-0.5 text-xs"
              >
                <button
                  type="button"
                  onClick={() => setExecutionMode('economical')}
                  className={`px-2.5 py-1 rounded flex items-center gap-1 font-medium transition-colors ${
                    executionMode === 'economical'
                      ? 'bg-canvas text-ink shadow-subtle border border-line'
                      : 'text-ink-muted hover:text-ink'
                  }`}
                  title="Uses fast flash/mini models and compact token budgets"
                >
                  <Zap className="w-3 h-3 text-emerald-600" />
                  Economical
                </button>
                <button
                  type="button"
                  onClick={() => setExecutionMode('quality')}
                  className={`px-2.5 py-1 rounded flex items-center gap-1 font-medium transition-colors ${
                    executionMode === 'quality'
                      ? 'bg-canvas text-ink shadow-subtle border border-line'
                      : 'text-ink-muted hover:text-ink'
                  }`}
                  title="Uses flagship reasoning models for deeper deliverables"
                >
                  <Sparkles className="w-3 h-3 text-accent" />
                  Quality
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting || !objective.trim()}
              className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-md bg-accent text-white text-xs font-semibold hover:bg-accent-hover disabled:opacity-50 transition-colors shadow-subtle"
            >
              {submitting ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  Planning Workflow…
                </>
              ) : (
                <>
                  <Play className="w-3.5 h-3.5" />
                  Execute Objective
                </>
              )}
            </button>
          </div>
        </form>
      </section>

      {/* Interrupted / Resumable Workflows Alert */}
      {interruptedWorkflows.length > 0 && (
        <section
          aria-label="Interrupted workflows"
          className="border border-line rounded-lg bg-canvas-subtle p-4"
        >
          <div className="flex items-center justify-between gap-2 mb-3">
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-600" />
              <h2 className="text-xs font-semibold text-ink uppercase tracking-wider">
                Resumable / In-Progress Workflows ({interruptedWorkflows.length})
              </h2>
            </div>
            <span className="text-[11px] text-ink-muted">
              Completed tasks are preserved and will not be rerun
            </span>
          </div>
          <div className="space-y-2">
            {interruptedWorkflows.slice(0, 3).map((wf) => (
              <div
                key={wf.id}
                className="bg-canvas border border-line rounded-md p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <StatusBadge status={wf.status} />
                    <Link
                      href={`/app/workflows/${wf.id}`}
                      className="text-xs font-semibold text-ink hover:text-accent truncate"
                    >
                      {wf.title}
                    </Link>
                  </div>
                  <p className="text-xs text-ink-secondary mt-1 truncate">
                    {truncate(wf.user_request, 120)}
                  </p>
                </div>
                <button
                  type="button"
                  disabled={resumingId === wf.id}
                  onClick={() => handleResumeWorkflow(wf.id)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-ink text-white text-xs font-medium hover:bg-ink/90 shrink-0"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  {wf.status === 'failed' ? 'Retry Failed Tasks' : 'Resume Workflow'}
                </button>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Workforce Availability Strip */}
      <section aria-label="AI workforce status" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {[
          {
            key: 'coordinator',
            defaultName: 'Chief of Staff',
            role: 'Coordinator & Planner',
          },
          {
            key: 'research',
            defaultName: 'Research Specialist',
            role: 'Market & Competitor Analysis',
          },
          {
            key: 'product',
            defaultName: 'Product & Strategy Lead',
            role: 'PRD, SRS, Strategy & Tasks',
          },
          {
            key: 'marketing',
            defaultName: 'Growth & Marketing Lead',
            role: 'Positioning & Launch Campaigns',
          },
        ].map((slot) => {
          const record = agents.find((a) => a.role_key === slot.key);
          const enabled = record ? record.is_enabled : true;
          const providerReady = configuredProviders.length > 0;
          return (
            <div
              key={slot.key}
              className="bg-canvas border border-line rounded-lg p-3.5 flex flex-col justify-between gap-2"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-xs font-semibold text-ink">
                    {record?.name || slot.defaultName}
                  </p>
                  <p className="text-[11px] text-ink-muted">{record?.role || slot.role}</p>
                </div>
                <span
                  className={`inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-medium border ${
                    !enabled
                      ? 'bg-zinc-100 text-zinc-500 border-zinc-200'
                      : providerReady
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                        : 'bg-amber-50 text-amber-700 border-amber-200'
                  }`}
                >
                  {!enabled ? 'Disabled' : providerReady ? 'Ready' : 'No API Key'}
                </span>
              </div>
              <div className="text-[11px] text-ink-muted flex items-center justify-between pt-1 border-t border-line-subtle">
                <span>
                  Provider:{' '}
                  <strong className="font-medium text-ink-secondary">
                    {record?.provider && record.provider !== 'auto'
                      ? record.provider.toUpperCase()
                      : configuredProviders[0]?.toUpperCase() || 'AUTO'}
                  </strong>
                </span>
                <Link href="/app/agents" className="text-accent hover:underline">
                  Configure
                </Link>
              </div>
            </div>
          );
        })}
      </section>

      {/* Main 3-Column / Responsive Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Recent Workflows (5 cols) */}
        <section className="lg:col-span-5 bg-canvas border border-line rounded-lg p-4 flex flex-col">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-semibold text-ink flex items-center gap-2">
              <GitBranch className="w-4 h-4 text-ink-muted" />
              Recent Workflows
            </h2>
            <Link href="/app/workflows" className="text-xs text-accent hover:underline">
              View all
            </Link>
          </div>

          {workflows.length === 0 ? (
            <EmptyState
              icon={GitBranch}
              title="No workflows executed yet"
              description="Submit your first business objective above to generate a persisted multi-agent task plan."
            />
          ) : (
            <div className="divide-y divide-line">
              {workflows.slice(0, 6).map((wf) => (
                <Link
                  key={wf.id}
                  href={`/app/workflows/${wf.id}`}
                  className="py-3 first:pt-1 last:pb-1 flex items-start justify-between gap-3 group"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-ink group-hover:text-accent transition-colors truncate">
                      {wf.title}
                    </p>
                    <p className="text-[11px] text-ink-secondary mt-0.5 truncate">
                      {truncate(wf.user_request, 90)}
                    </p>
                    <p className="text-[10px] text-ink-muted mt-1 flex items-center gap-2">
                      <span>{formatRelativeTime(wf.created_at)}</span>
                      <span>·</span>
                      <span className="capitalize">{wf.execution_mode} mode</span>
                    </p>
                  </div>
                  <StatusBadge status={wf.status} className="shrink-0" />
                </Link>
              ))}
            </div>
          )}
        </section>

        {/* Deliverables & Approvals (4 cols) */}
        <div className="lg:col-span-4 space-y-5">
          {/* Pending Approvals */}
          <section className="bg-canvas border border-line rounded-lg p-4">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-sm font-semibold text-ink flex items-center gap-2">
                <CheckSquare className="w-4 h-4 text-ink-muted" />
                Pending Approvals
              </h2>
              <Link href="/app/approvals" className="text-xs text-accent hover:underline">
                Approval Center
              </Link>
            </div>
            {pendingApprovals.length === 0 ? (
              <p className="text-xs text-ink-muted py-4 text-center border border-dashed border-line rounded-md">
                No queued external drafts awaiting sign-off.
              </p>
            ) : (
              <div className="divide-y divide-line">
                {pendingApprovals.slice(0, 4).map((ap) => (
                  <Link
                    key={ap.id}
                    href="/app/approvals"
                    className="py-2.5 first:pt-0 last:pb-0 flex items-center justify-between gap-2 group"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-medium text-ink group-hover:text-accent truncate">
                        {ap.title}
                      </p>
                      <p className="text-[10px] text-ink-muted">
                        {ap.action_type.replace(/_/g, ' ')} · {formatRelativeTime(ap.created_at)}
                      </p>
                    </div>
                    <ArrowRight className="w-3.5 h-3.5 text-ink-muted group-hover:text-accent shrink-0" />
                  </Link>
                ))}
              </div>
            )}
          </section>

          {/* Latest Deliverables */}
          <section className="bg-canvas border border-line rounded-lg p-4">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-sm font-semibold text-ink flex items-center gap-2">
                <FileText className="w-4 h-4 text-ink-muted" />
                Latest Deliverables
              </h2>
              <Link href="/app/deliverables" className="text-xs text-accent hover:underline">
                All outputs
              </Link>
            </div>
            {deliverables.length === 0 ? (
              <p className="text-xs text-ink-muted py-4 text-center border border-dashed border-line rounded-md">
                Deliverables appear here as specialist agents complete tasks.
              </p>
            ) : (
              <div className="divide-y divide-line">
                {deliverables.slice(0, 5).map((del) => (
                  <Link
                    key={del.id}
                    href={`/app/deliverables/${del.id}`}
                    className="py-2.5 first:pt-0 last:pb-0 flex items-start justify-between gap-2 group"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-medium text-ink group-hover:text-accent truncate">
                        {del.title}
                      </p>
                      <p className="text-[10px] text-ink-muted">
                        {DeliverableTypeLabel(del.deliverable_type)} ·{' '}
                        {formatRelativeTime(del.created_at)}
                      </p>
                    </div>
                    <StatusBadge status={del.status} className="shrink-0" />
                  </Link>
                ))}
              </div>
            )}
          </section>
        </div>

        {/* Activity Feed (3 cols) */}
        <section className="lg:col-span-3 bg-canvas border border-line rounded-lg p-4 flex flex-col">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-semibold text-ink flex items-center gap-2">
              <Clock className="w-4 h-4 text-ink-muted" />
              Activity Log
            </h2>
          </div>

          {activityLogs.length === 0 ? (
            <p className="text-xs text-ink-muted py-6 text-center border border-dashed border-line rounded-md">
              System events, agent transitions, and approvals are logged here.
            </p>
          ) : (
            <ol className="space-y-3">
              {activityLogs.slice(0, 8).map((log) => (
                <li key={log.id} className="text-xs border-l-2 border-line pl-3 py-0.5">
                  <p className="text-ink font-medium leading-snug">{log.message}</p>
                  <p className="text-[10px] text-ink-muted mt-0.5">
                    {log.event_type.replace(/_/g, ' ')} · {formatRelativeTime(log.created_at)}
                  </p>
                </li>
              ))}
            </ol>
          )}
        </section>
      </div>
    </div>
  );
}
