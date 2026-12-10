'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { CheckCircle2, CheckSquare, ExternalLink, ShieldCheck, XCircle } from 'lucide-react';
import { EmptyState, StatusBadge } from '@/components/ui/primitives';
import { useToast } from '@/components/ui/toast';
import { formatRelativeTime } from '@/lib/utils';
import type { ApprovalItem } from '@/types/database';

export function ApprovalsClient({ initialApprovals }: { initialApprovals: ApprovalItem[] }) {
  const router = useRouter();
  const { toast } = useToast();
  const [approvals, setApprovals] = useState<ApprovalItem[]>(initialApprovals);
  const [notesMap, setNotesMap] = useState<Record<string, string>>({});
  const [summaryEditMap, setSummaryEditMap] = useState<Record<string, string>>({});
  const [busyId, setBusyId] = useState<string | null>(null);

  async function handleReview(item: ApprovalItem, status: 'approved' | 'rejected') {
    setBusyId(item.id);
    try {
      const res = await fetch(`/api/approvals/${item.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          status,
          reviewerNotes: notesMap[item.id] || undefined,
          updatedSummary: summaryEditMap[item.id] || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Approval decision failed');

      setApprovals((prev) => prev.map((a) => (a.id === item.id ? data.approval : a)));
      toast({
        title: status === 'approved' ? 'Action draft approved' : 'Action draft rejected',
        description: 'Decision logged with reviewer timestamp. No external auto-publishing occurs.',
        variant: 'success',
      });
      router.refresh();
    } catch (err) {
      toast({
        title: 'Could not update approval',
        description: err instanceof Error ? err.message : 'Unexpected error',
        variant: 'error',
      });
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-ink">Founder Approval Center</h1>
          <p className="text-xs text-ink-secondary mt-0.5">
            AI-generated external campaigns and public drafts remain locked until reviewed and
            signed off.
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-canvas-subtle border border-line text-xs text-ink-secondary self-start">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
          Zero Auto-Publish Policy Active
        </span>
      </div>

      {approvals.length === 0 ? (
        <EmptyState
          icon={CheckSquare}
          title="No pending or historical approvals"
          description="When the Marketing or Product specialist drafts social posts or external campaigns, they appear here for review."
        />
      ) : (
        <div className="space-y-3">
          {approvals.map((item) => {
            const payload = item.action_payload || {};
            const summaryText =
              summaryEditMap[item.id] ??
              (typeof payload.summary === 'string' ? payload.summary : '');
            const deliverableId =
              item.deliverable_id ||
              (typeof payload.deliverable_id === 'string' ? payload.deliverable_id : null);
            const reviewedEmail =
              typeof payload.reviewed_by_email === 'string'
                ? payload.reviewed_by_email
                : 'Workspace Reviewer';

            return (
              <div
                key={item.id}
                className="bg-canvas border border-line rounded-lg p-5 shadow-subtle space-y-3"
              >
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <StatusBadge status={item.status} />
                      <span className="text-[11px] font-mono text-ink-muted">
                        {item.action_type}
                      </span>
                      <span className="text-[11px] text-ink-muted">
                        · Queued {formatRelativeTime(item.created_at)}
                      </span>
                    </div>
                    <h2 className="text-sm font-semibold text-ink mt-1">{item.title}</h2>
                  </div>

                  {deliverableId && (
                    <Link
                      href={`/app/deliverables/${deliverableId}`}
                      className="inline-flex items-center gap-1 text-xs font-medium text-accent hover:underline shrink-0"
                    >
                      Inspect Full Draft <ExternalLink className="w-3 h-3" />
                    </Link>
                  )}
                </div>

                {item.status === 'pending' ? (
                  <div className="space-y-3 pt-1">
                    <div>
                      <label className="block text-[11px] font-medium text-ink-secondary mb-1">
                        Draft Action Summary (Editable before approval)
                      </label>
                      <textarea
                        rows={2}
                        value={summaryText}
                        onChange={(e) =>
                          setSummaryEditMap((m) => ({ ...m, [item.id]: e.target.value }))
                        }
                        className="w-full rounded-md border border-line bg-canvas px-3 py-2 text-xs text-ink"
                      />
                    </div>
                    <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                      <input
                        type="text"
                        value={notesMap[item.id] || ''}
                        onChange={(e) =>
                          setNotesMap((m) => ({ ...m, [item.id]: e.target.value }))
                        }
                        placeholder="Optional reviewer note…"
                        className="flex-1 rounded-md border border-line bg-canvas px-3 py-1.5 text-xs text-ink"
                      />
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          disabled={busyId === item.id}
                          onClick={() => handleReview(item, 'approved')}
                          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-md bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700 disabled:opacity-50"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          Approve Draft
                        </button>
                        <button
                          type="button"
                          disabled={busyId === item.id}
                          onClick={() => handleReview(item, 'rejected')}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-red-200 bg-red-50 text-red-700 text-xs font-medium hover:bg-red-100 disabled:opacity-50"
                        >
                          <XCircle className="w-3.5 h-3.5" />
                          Reject
                        </button>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="text-xs text-ink-secondary space-y-1 pt-1 border-t border-line-subtle">
                    {summaryText && <p>{summaryText}</p>}
                    <p className="text-[11px] text-ink-muted">
                      Reviewed by <strong>{reviewedEmail}</strong>{' '}
                      {item.reviewed_at ? formatRelativeTime(item.reviewed_at) : ''}
                      {item.reviewer_notes ? ` · Note: "${item.reviewer_notes}"` : ''}
                    </p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
