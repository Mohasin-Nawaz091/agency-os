'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowLeft,
  BookmarkPlus,
  Brain,
  Check,
  CheckCircle2,
  Copy,
  Download,
  Eye,
  Loader2,
  Pencil,
  Save,
  XCircle,
} from 'lucide-react';
import { MarkdownView } from '@/components/ui/markdown-view';
import { DeliverableTypeLabel, StatusBadge } from '@/components/ui/primitives';
import { useToast } from '@/components/ui/toast';
import type { Deliverable, DeliverableStatus } from '@/types/database';

export function DeliverableEditorClient({
  initialDeliverable,
}: {
  initialDeliverable: Deliverable;
}) {
  const router = useRouter();
  const { toast } = useToast();

  const [deliverable, setDeliverable] = useState<Deliverable>(initialDeliverable);
  const [title, setTitle] = useState(initialDeliverable.title);
  const [markdown, setMarkdown] = useState(initialDeliverable.content_markdown);
  const [mode, setMode] = useState<'preview' | 'edit'>('preview');
  const [saving, setSaving] = useState(false);
  const [copied, setCopied] = useState(false);
  const [promoting, setPromoting] = useState(false);

  async function handleSave(newStatus?: DeliverableStatus) {
    setSaving(true);
    try {
      const res = await fetch(`/api/deliverables/${deliverable.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: title.trim(),
          contentMarkdown: markdown,
          ...(newStatus ? { status: newStatus } : {}),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to save');
      setDeliverable(data.deliverable);
      toast({
        title: newStatus ? `Deliverable marked ${newStatus}` : 'Changes saved',
        variant: 'success',
      });
      router.refresh();
    } catch (err) {
      toast({
        title: 'Save error',
        description: err instanceof Error ? err.message : 'Unexpected error',
        variant: 'error',
      });
    } finally {
      setSaving(false);
    }
  }

  async function handleCopy() {
    await navigator.clipboard.writeText(markdown);
    setCopied(true);
    toast({ title: 'Copied Markdown to clipboard', variant: 'success' });
    setTimeout(() => setCopied(false), 2000);
  }

  function handleExport() {
    const blob = new Blob([markdown], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.md`;
    a.click();
    URL.revokeObjectURL(url);
  }

  async function handleSaveToBrain() {
    setPromoting(true);
    try {
      const res = await fetch('/api/knowledge', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          organizationId: deliverable.organization_id,
          projectId: deliverable.project_id,
          title: `Approved Deliverable: ${title}`,
          itemType: 'decision',
          status: 'approved_fact',
          sourceName: DeliverableTypeLabel(deliverable.deliverable_type),
          contentText: markdown.slice(0, 12000),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to save to Company Brain');
      toast({
        title: 'Saved to Company Brain as Verified Fact',
        variant: 'success',
      });
    } catch (err) {
      toast({
        title: 'Failed to promote to Company Brain',
        description: err instanceof Error ? err.message : 'Unexpected error',
        variant: 'error',
      });
    } finally {
      setPromoting(false);
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="space-y-1">
          <div className="flex items-center gap-3 text-xs text-ink-muted">
            <Link href="/app/deliverables" className="inline-flex items-center gap-1 hover:text-ink">
              <ArrowLeft className="w-3.5 h-3.5" />
              All Deliverables
            </Link>
            {deliverable.workflow_id && (
              <>
                <span>·</span>
                <Link
                  href={`/app/workflows/${deliverable.workflow_id}`}
                  className="text-accent hover:underline"
                >
                  Originating Workflow
                </Link>
              </>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <StatusBadge status={deliverable.status} />
            <span className="text-xs text-ink-secondary">
              {DeliverableTypeLabel(deliverable.deliverable_type)}
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-line bg-canvas text-xs font-medium text-ink hover:bg-canvas-subtle"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
            Copy
          </button>
          <button
            type="button"
            onClick={handleExport}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-line bg-canvas text-xs font-medium text-ink hover:bg-canvas-subtle"
          >
            <Download className="w-3.5 h-3.5" />
            Export .md
          </button>
          <button
            type="button"
            disabled={promoting}
            onClick={handleSaveToBrain}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-line bg-canvas text-xs font-medium text-ink hover:bg-canvas-subtle"
          >
            <BookmarkPlus className="w-3.5 h-3.5 text-accent" />
            Save to Brain
          </button>
          <button
            type="button"
            disabled={saving}
            onClick={() => handleSave('approved')}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700"
          >
            <CheckCircle2 className="w-3.5 h-3.5" />
            Approve
          </button>
          {deliverable.status !== 'rejected' && (
            <button
              type="button"
              disabled={saving}
              onClick={() => handleSave('rejected')}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border border-red-200 bg-red-50 text-red-700 text-xs font-medium hover:bg-red-100"
            >
              <XCircle className="w-3.5 h-3.5" />
              Reject
            </button>
          )}
        </div>
      </div>

      {/* Editor / Preview Card */}
      <div className="bg-canvas border border-line rounded-lg shadow-subtle overflow-hidden">
        <div className="px-4 py-3 border-b border-line bg-canvas-subtle flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            aria-label="Deliverable title"
            className="text-sm font-semibold text-ink bg-transparent border-b border-transparent focus:border-accent px-1 py-0.5 flex-1 min-w-0"
          />

          <div className="flex items-center gap-2 shrink-0">
            <div className="inline-flex rounded-md border border-line bg-canvas p-0.5 text-xs">
              <button
                type="button"
                onClick={() => setMode('preview')}
                className={`px-2.5 py-1 rounded inline-flex items-center gap-1 font-medium ${
                  mode === 'preview' ? 'bg-canvas-muted text-ink' : 'text-ink-muted'
                }`}
              >
                <Eye className="w-3.5 h-3.5" />
                Rendered
              </button>
              <button
                type="button"
                onClick={() => setMode('edit')}
                className={`px-2.5 py-1 rounded inline-flex items-center gap-1 font-medium ${
                  mode === 'edit' ? 'bg-canvas-muted text-ink' : 'text-ink-muted'
                }`}
              >
                <Pencil className="w-3.5 h-3.5" />
                Edit Markdown
              </button>
            </div>

            <button
              type="button"
              disabled={saving}
              onClick={() => handleSave()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-ink text-white text-xs font-semibold hover:bg-ink/90 disabled:opacity-50"
            >
              {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
              Save
            </button>
          </div>
        </div>

        {Array.isArray(deliverable.sources_json) && deliverable.sources_json.length > 0 && (
          <div className="px-5 py-2.5 border-b border-line bg-accent-subtle/40 text-xs flex flex-wrap items-center gap-2">
            <Brain className="w-3.5 h-3.5 text-accent" />
            <span className="font-medium text-ink">Company Brain Sources Cited:</span>
            {deliverable.sources_json.map((src, idx) => (
              <span
                key={idx}
                className="px-2 py-0.5 rounded bg-canvas border border-line text-[11px] text-ink-secondary"
              >
                {src.title} ({src.trust_status.replace('_', ' ')})
              </span>
            ))}
          </div>
        )}

        <div className="p-5 sm:p-6">
          {mode === 'preview' ? (
            <MarkdownView content={markdown} />
          ) : (
            <textarea
              rows={22}
              value={markdown}
              onChange={(e) => setMarkdown(e.target.value)}
              className="w-full font-mono text-xs text-ink bg-canvas-subtle border border-line rounded-md p-4 leading-relaxed focus:border-accent"
            />
          )}
        </div>
      </div>
    </div>
  );
}
