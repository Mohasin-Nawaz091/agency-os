import React from 'react';
import { cn } from '@/lib/utils';
import type {
  ApprovalStatus,
  DeliverableStatus,
  KnowledgeTrustStatus,
  TaskStatus,
  WorkflowStatus,
} from '@/types/database';

export function StatusBadge({
  status,
  className,
}: {
  status:
    | WorkflowStatus
    | TaskStatus
    | DeliverableStatus
    | ApprovalStatus
    | KnowledgeTrustStatus
    | string;
  className?: string;
}) {
  const styles: Record<string, string> = {
    completed: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    approved: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    approved_fact: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    active: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    running: 'bg-blue-50 text-blue-700 border-blue-200',
    in_review: 'bg-blue-50 text-blue-700 border-blue-200',
    imported_source: 'bg-slate-50 text-slate-700 border-slate-200',
    queued: 'bg-zinc-100 text-zinc-700 border-zinc-200',
    draft: 'bg-zinc-100 text-zinc-700 border-zinc-200',
    planning: 'bg-zinc-100 text-zinc-700 border-zinc-200',
    waiting_approval: 'bg-amber-50 text-amber-700 border-amber-200',
    pending: 'bg-amber-50 text-amber-700 border-amber-200',
    ai_suggestion: 'bg-amber-50 text-amber-700 border-amber-200',
    paused: 'bg-amber-50 text-amber-700 border-amber-200',
    failed: 'bg-red-50 text-red-700 border-red-200',
    rejected: 'bg-red-50 text-red-700 border-red-200',
    cancelled: 'bg-zinc-100 text-zinc-500 border-zinc-200',
    archived: 'bg-zinc-100 text-zinc-500 border-zinc-200',
  };

  const labels: Record<string, string> = {
    queued: 'Queued',
    running: 'Running',
    waiting_approval: 'Waiting Approval',
    completed: 'Completed',
    failed: 'Failed',
    cancelled: 'Cancelled',
    draft: 'Draft',
    in_review: 'In Review',
    approved: 'Approved',
    rejected: 'Rejected',
    pending: 'Pending Approval',
    approved_fact: 'Verified Fact',
    imported_source: 'Imported Source',
    ai_suggestion: 'AI Suggestion',
    archived: 'Archived',
  };

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-[11px] font-medium border',
        styles[status] || 'bg-canvas-muted text-ink-secondary border-line',
        className
      )}
    >
      {status === 'running' && (
        <span className="w-1.5 h-1.5 rounded-full bg-blue-600 animate-pulse" />
      )}
      {labels[status] || status.replace(/_/g, ' ')}
    </span>
  );
}

export function DeliverableTypeLabel(type: string): string {
  const map: Record<string, string> = {
    research_report: 'Research Report',
    business_strategy: 'Business Strategy',
    project_brief: 'Project Brief',
    prd: 'Product Requirements (PRD)',
    srs: 'System Requirements (SRS)',
    user_stories: 'User Stories & Dev Tasks',
    marketing_strategy: 'Marketing & Positioning Strategy',
    social_posts: 'Social Campaign Drafts',
    content_calendar: 'Content Calendar',
    decision_summary: 'Decision Summary',
  };
  return map[type] || type.replace(/_/g, ' ');
}

export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
}: {
  icon?: React.ComponentType<{ className?: string }>;
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="border border-dashed border-line rounded-lg p-8 text-center bg-canvas-subtle/60 flex flex-col items-center justify-center">
      {Icon && (
        <div className="w-9 h-9 rounded-md bg-canvas border border-line flex items-center justify-center text-ink-muted mb-3">
          <Icon className="w-4 h-4" />
        </div>
      )}
      <h3 className="text-sm font-semibold text-ink">{title}</h3>
      <p className="text-xs text-ink-secondary mt-1 max-w-md leading-relaxed">{description}</p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
