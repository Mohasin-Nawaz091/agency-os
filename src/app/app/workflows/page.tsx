import React from 'react';
import Link from 'next/link';
import { ArrowRight, GitBranch, Plus } from 'lucide-react';
import { EmptyState, StatusBadge } from '@/components/ui/primitives';
import { WorkspaceOnboarding } from '@/components/workspace/workspace-onboarding';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { formatRelativeTime, truncate } from '@/lib/utils';
import { getWorkspaceContext } from '@/lib/workspace';
import type { Workflow } from '@/types/database';

export default async function WorkflowsListPage() {
  const ctx = await getWorkspaceContext();

  if (ctx.supabaseConfigured && ctx.user && !ctx.activeOrg) {
    return <WorkspaceOnboarding />;
  }

  let workflows: Workflow[] = [];
  if (ctx.supabaseConfigured && ctx.activeOrg) {
    const supabase = await createSupabaseServerClient();
    if (supabase) {
      const { data } = await supabase
        .from('workflows')
        .select('*')
        .eq('organization_id', ctx.activeOrg.id)
        .order('created_at', { ascending: false })
        .limit(40);
      workflows = ((data as Workflow[] | null) ?? []);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-ink">Workflow Executions</h1>
          <p className="text-xs text-ink-secondary mt-0.5">
            Persisted multi-agent plans, task state transitions, and combined deliverables.
          </p>
        </div>
        <Link
          href="/app"
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md bg-accent text-white text-xs font-semibold hover:bg-accent-hover self-start"
        >
          <Plus className="w-3.5 h-3.5" />
          New Objective
        </Link>
      </div>

      {workflows.length === 0 ? (
        <EmptyState
          icon={GitBranch}
          title="No workflows recorded yet"
          description="Launch an objective from the Command Center to create a persisted execution plan across Research, Product, and Marketing agents."
          action={
            <Link
              href="/app"
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-md bg-ink text-white text-xs font-medium"
            >
              Go to Command Center
            </Link>
          }
        />
      ) : (
        <div className="bg-canvas border border-line rounded-lg divide-y divide-line shadow-subtle">
          {workflows.map((wf) => (
            <Link
              key={wf.id}
              href={`/app/workflows/${wf.id}`}
              className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-canvas-subtle/60 transition-colors group"
            >
              <div className="min-w-0 space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <StatusBadge status={wf.status} />
                  <span className="text-sm font-semibold text-ink group-hover:text-accent truncate">
                    {wf.title}
                  </span>
                </div>
                <p className="text-xs text-ink-secondary leading-relaxed">
                  {truncate(wf.user_request, 150)}
                </p>
                <div className="flex flex-wrap items-center gap-2 text-[11px] text-ink-muted">
                  <span>{formatRelativeTime(wf.created_at)}</span>
                  <span>·</span>
                  <span className="capitalize">{wf.execution_mode} mode</span>
                  {wf.plan_json?.coordinator_provider && (
                    <>
                      <span>·</span>
                      <span>
                        Planner: {wf.plan_json.coordinator_provider.toUpperCase()}
                      </span>
                    </>
                  )}
                  {wf.usage_metadata?.total_tokens ? (
                    <>
                      <span>·</span>
                      <span>{wf.usage_metadata.total_tokens.toLocaleString()} tokens</span>
                    </>
                  ) : null}
                </div>
              </div>
              <div className="flex items-center gap-2 text-xs font-medium text-ink-secondary group-hover:text-accent shrink-0">
                <span>Inspect</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
