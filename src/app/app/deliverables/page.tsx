import React from 'react';
import Link from 'next/link';
import { ArrowRight, FileText } from 'lucide-react';
import { DeliverableTypeLabel, EmptyState, StatusBadge } from '@/components/ui/primitives';
import { WorkspaceOnboarding } from '@/components/workspace/workspace-onboarding';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { formatRelativeTime, truncate } from '@/lib/utils';
import { getWorkspaceContext } from '@/lib/workspace';
import type { Deliverable } from '@/types/database';

export default async function DeliverablesListPage() {
  const ctx = await getWorkspaceContext();
  if (ctx.supabaseConfigured && ctx.user && !ctx.activeOrg) {
    return <WorkspaceOnboarding />;
  }

  let deliverables: Deliverable[] = [];
  if (ctx.supabaseConfigured && ctx.activeOrg) {
    const supabase = await createSupabaseServerClient();
    if (supabase) {
      const { data } = await supabase
        .from('deliverables')
        .select('*')
        .eq('organization_id', ctx.activeOrg.id)
        .order('created_at', { ascending: false })
        .limit(50);
      deliverables = ((data as Deliverable[] | null) ?? []);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold tracking-tight text-ink">Deliverables Workspace</h1>
        <p className="text-xs text-ink-secondary mt-0.5">
          Structured research reports, strategies, PRDs, content calendars, and campaign drafts.
        </p>
      </div>

      {deliverables.length === 0 ? (
        <EmptyState
          icon={FileText}
          title="No deliverables generated yet"
          description="Execute a business objective in the Command Center to generate structured Markdown outputs."
          action={
            <Link
              href="/app"
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-md bg-ink text-white text-xs font-medium"
            >
              Launch Workflow
            </Link>
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {deliverables.map((del) => (
            <Link
              key={del.id}
              href={`/app/deliverables/${del.id}`}
              className="bg-canvas border border-line rounded-lg p-4 shadow-subtle hover:border-line-strong transition-colors flex flex-col justify-between gap-3 group"
            >
              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-medium text-accent">
                    {DeliverableTypeLabel(del.deliverable_type)}
                  </span>
                  <StatusBadge status={del.status} />
                </div>
                <h2 className="text-sm font-semibold text-ink group-hover:text-accent">
                  {del.title}
                </h2>
                <p className="text-xs text-ink-secondary leading-relaxed">
                  {truncate(del.content_markdown.replace(/[#*`>-]/g, ' '), 150)}
                </p>
              </div>
              <div className="pt-2 border-t border-line-subtle flex items-center justify-between text-[11px] text-ink-muted">
                <span>{formatRelativeTime(del.created_at)}</span>
                <span className="inline-flex items-center gap-1 font-medium text-ink-secondary group-hover:text-accent">
                  Open &amp; Edit <ArrowRight className="w-3 h-3" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
