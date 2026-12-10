'use client';

import React, { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Archive,
  Brain,
  CheckCircle2,
  FileUp,
  Globe,
  Loader2,
  Pencil,
  Plus,
  Search,
  Trash2,
} from 'lucide-react';
import { CompanyProfileEditor } from './company-profile-editor';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { EmptyState, StatusBadge } from '@/components/ui/primitives';
import { useToast } from '@/components/ui/toast';
import { formatRelativeTime, truncate } from '@/lib/utils';
import type {
  CompanyProfile,
  KnowledgeItem,
  KnowledgeTrustStatus,
  Project,
} from '@/types/database';

interface KnowledgeLibraryClientProps {
  organizationId: string;
  initialProfile: CompanyProfile | null;
  initialItems: KnowledgeItem[];
  projects: Project[];
}

export function KnowledgeLibraryClient({
  organizationId,
  initialProfile,
  initialItems,
  projects,
}: KnowledgeLibraryClientProps) {
  const router = useRouter();
  const { toast } = useToast();

  const [items, setItems] = useState<KnowledgeItem[]>(initialItems);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');

  // Create Note / Decision / URL state
  const [title, setTitle] = useState('');
  const [itemType, setItemType] = useState<'note' | 'decision' | 'url' | 'meeting'>('decision');
  const [trustStatus, setTrustStatus] = useState<'approved_fact' | 'imported_source'>(
    'approved_fact'
  );
  const [projectId, setProjectId] = useState('');
  const [urlInput, setUrlInput] = useState('');
  const [contentText, setContentText] = useState('');
  const [creating, setCreating] = useState(false);

  // File Upload state
  const [uploading, setUploading] = useState(false);

  // Edit & Delete states
  const [editingItem, setEditingItem] = useState<KnowledgeItem | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editContent, setEditContent] = useState('');
  const [savingEdit, setSavingEdit] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<KnowledgeItem | null>(null);
  const [deleting, setDeleting] = useState(false);

  const filteredItems = useMemo(() => {
    return items.filter((item) => {
      if (statusFilter === 'all' && item.status === 'archived') return false;
      if (statusFilter !== 'all' && item.status !== statusFilter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          item.title.toLowerCase().includes(q) ||
          item.content_text.toLowerCase().includes(q) ||
          (item.source_name || '').toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [items, searchQuery, statusFilter]);

  async function handleCreateItem(e: React.FormEvent) {
    e.preventDefault();
    setCreating(true);
    try {
      const res = await fetch('/api/knowledge', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          organizationId,
          projectId: projectId || null,
          title: title.trim(),
          itemType,
          status: trustStatus,
          url: itemType === 'url' ? urlInput.trim() : undefined,
          contentText: contentText.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to add knowledge item');

      if (!data.deduplicated) {
        setItems((prev) => [data.item, ...prev]);
      }
      setTitle('');
      setContentText('');
      setUrlInput('');
      toast({
        title: data.deduplicated ? 'Identical memory already indexed' : 'Saved to Company Brain',
        description: 'Indexed into searchable chunks for specialist agent retrieval.',
        variant: 'success',
      });
      router.refresh();
    } catch (err) {
      toast({
        title: 'Could not add knowledge',
        description: err instanceof Error ? err.message : 'Unexpected error',
        variant: 'error',
      });
    } finally {
      setCreating(false);
    }
  }

  async function handleFileUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const form = new FormData();
      form.append('file', file);
      form.append('organizationId', organizationId);
      if (projectId) form.append('projectId', projectId);

      const res = await fetch('/api/knowledge/upload', {
        method: 'POST',
        body: form,
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Upload failed');

      setItems((prev) => [data.item, ...prev]);
      toast({
        title: 'File uploaded & indexed',
        description: `${file.name} extracted and chunked into Company Brain.`,
        variant: 'success',
      });
      router.refresh();
    } catch (err) {
      toast({
        title: 'File upload failed',
        description: err instanceof Error ? err.message : 'Unexpected error',
        variant: 'error',
      });
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  }

  async function handleChangeStatus(item: KnowledgeItem, newStatus: KnowledgeTrustStatus) {
    try {
      const res = await fetch(`/api/knowledge/${item.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Update failed');
      setItems((prev) => prev.map((i) => (i.id === item.id ? data.item : i)));
      toast({
        title:
          newStatus === 'approved_fact'
            ? 'Verified as Company Fact'
            : `Moved to ${newStatus.replace('_', ' ')}`,
        variant: 'success',
      });
    } catch (err) {
      toast({
        title: 'Status update failed',
        description: err instanceof Error ? err.message : 'Unexpected error',
        variant: 'error',
      });
    }
  }

  async function handleSaveEdit(e: React.FormEvent) {
    e.preventDefault();
    if (!editingItem) return;
    setSavingEdit(true);
    try {
      const res = await fetch(`/api/knowledge/${editingItem.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: editTitle.trim(),
          contentText: editContent.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Save failed');
      setItems((prev) => prev.map((i) => (i.id === editingItem.id ? data.item : i)));
      setEditingItem(null);
      toast({ title: 'Memory updated & re-chunked', variant: 'success' });
    } catch (err) {
      toast({
        title: 'Failed to update memory',
        description: err instanceof Error ? err.message : 'Unexpected error',
        variant: 'error',
      });
    } finally {
      setSavingEdit(false);
    }
  }

  async function handleConfirmDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/knowledge/${deleteTarget.id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Delete failed');
      setItems((prev) => prev.filter((i) => i.id !== deleteTarget.id));
      setDeleteTarget(null);
      toast({ title: 'Knowledge item deleted', variant: 'info' });
    } catch (err) {
      toast({
        title: 'Could not delete item',
        description: err instanceof Error ? err.message : 'Unexpected error',
        variant: 'error',
      });
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold tracking-tight text-ink">
          Company Brain &amp; Persistent Memory
        </h1>
        <p className="text-xs text-ink-secondary mt-0.5">
          Distinguishes verified company facts, imported documents, and AI-suggested workflow
          decisions. Agents retrieve only matching chunks per task.
        </p>
      </div>

      {/* Editable Company Profile */}
      <CompanyProfileEditor organizationId={organizationId} initialProfile={initialProfile} />

      {/* Add Memory + Upload Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <form
          onSubmit={handleCreateItem}
          className="lg:col-span-8 bg-canvas border border-line rounded-lg p-5 shadow-subtle space-y-3.5"
        >
          <h2 className="text-sm font-semibold text-ink flex items-center gap-2">
            <Plus className="w-4 h-4 text-accent" />
            Add Verified Fact, Decision, Note, or Public URL
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label htmlFor="kn-type" className="block text-xs font-medium text-ink mb-1">
                Entry Type
              </label>
              <select
                id="kn-type"
                value={itemType}
                onChange={(e) =>
                  setItemType(e.target.value as 'note' | 'decision' | 'url' | 'meeting')
                }
                className="w-full rounded-md border border-line bg-canvas px-2.5 py-2 text-xs text-ink"
              >
                <option value="decision">Approved Decision</option>
                <option value="note">Knowledge Note</option>
                <option value="meeting">Meeting Summary</option>
                <option value="url">Public Web URL</option>
              </select>
            </div>

            <div>
              <label htmlFor="kn-trust" className="block text-xs font-medium text-ink mb-1">
                Verification Tier
              </label>
              <select
                id="kn-trust"
                value={trustStatus}
                onChange={(e) =>
                  setTrustStatus(e.target.value as 'approved_fact' | 'imported_source')
                }
                className="w-full rounded-md border border-line bg-canvas px-2.5 py-2 text-xs text-ink"
              >
                <option value="approved_fact">Verified Company Fact</option>
                <option value="imported_source">Imported Reference Source</option>
              </select>
            </div>

            <div>
              <label htmlFor="kn-proj" className="block text-xs font-medium text-ink mb-1">
                Project Scope (Optional)
              </label>
              <select
                id="kn-proj"
                value={projectId}
                onChange={(e) => setProjectId(e.target.value)}
                className="w-full rounded-md border border-line bg-canvas px-2.5 py-2 text-xs text-ink"
              >
                <option value="">All Workspace Projects</option>
                {projects.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="kn-title" className="block text-xs font-medium text-ink mb-1">
              Title
            </label>
            <input
              id="kn-title"
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Pakistan SME Retainer Pricing Tiers & SLA Rules"
              className="w-full rounded-md border border-line bg-canvas px-3 py-2 text-xs text-ink"
            />
          </div>

          {itemType === 'url' && (
            <div>
              <label htmlFor="kn-url" className="block text-xs font-medium text-ink mb-1">
                Public HTTPS URL
              </label>
              <div className="flex items-center gap-2">
                <Globe className="w-4 h-4 text-ink-muted shrink-0" />
                <input
                  id="kn-url"
                  type="url"
                  required
                  value={urlInput}
                  onChange={(e) => setUrlInput(e.target.value)}
                  placeholder="https://example.com/brief"
                  className="w-full rounded-md border border-line bg-canvas px-3 py-2 text-xs text-ink"
                />
              </div>
            </div>
          )}

          <div>
            <label htmlFor="kn-content" className="block text-xs font-medium text-ink mb-1">
              {itemType === 'url'
                ? 'Optional Summary Override (leave blank to auto-extract text safely)'
                : 'Knowledge Content'}
            </label>
            <textarea
              id="kn-content"
              rows={3}
              required={itemType !== 'url'}
              value={contentText}
              onChange={(e) => setContentText(e.target.value)}
              placeholder="Enter facts, pricing rules, brand guardrails, client research, or strategic decisions…"
              className="w-full rounded-md border border-line bg-canvas px-3 py-2 text-xs text-ink"
            />
          </div>

          <button
            type="submit"
            disabled={creating}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-accent text-white text-xs font-semibold hover:bg-accent-hover disabled:opacity-50"
          >
            {creating ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                Indexing…
              </>
            ) : (
              <>
                <Plus className="w-3.5 h-3.5" />
                Add to Company Brain
              </>
            )}
          </button>
        </form>

        {/* Secure File Upload Card */}
        <div className="lg:col-span-4 bg-canvas border border-line rounded-lg p-5 shadow-subtle flex flex-col justify-between gap-4">
          <div className="space-y-2">
            <div className="w-8 h-8 rounded-md bg-canvas-subtle border border-line flex items-center justify-center text-accent">
              <FileUp className="w-4 h-4" />
            </div>
            <h2 className="text-sm font-semibold text-ink">Upload Document to Supabase Storage</h2>
            <p className="text-xs text-ink-secondary leading-relaxed">
              Upload Markdown (<code className="font-mono">.md</code>), text (
              <code className="font-mono">.txt</code>), CSV, or JSON briefs up to 5 MB. Text is
              extracted once, SHA-256 hashed, chunked, and stored under org-isolated RLS policies.
            </p>
          </div>

          <label className="cursor-pointer border-2 border-dashed border-line hover:border-accent rounded-lg p-6 text-center transition-colors bg-canvas-subtle/50">
            <input
              type="file"
              accept=".txt,.md,.markdown,.csv,.json,.yaml,.yml,.html,.pdf"
              disabled={uploading}
              onChange={handleFileUpload}
              className="sr-only"
            />
            {uploading ? (
              <span className="inline-flex items-center gap-2 text-xs font-medium text-accent">
                <Loader2 className="w-4 h-4 animate-spin" />
                Uploading &amp; Chunking…
              </span>
            ) : (
              <div className="space-y-1">
                <p className="text-xs font-semibold text-ink">Click to choose a file</p>
                <p className="text-[11px] text-ink-muted">.md, .txt, .csv, .json (max 5 MB)</p>
              </div>
            )}
          </label>
        </div>
      </div>

      {/* Knowledge Search & Trust Filter List */}
      <section className="bg-canvas border border-line rounded-lg p-5 shadow-subtle space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h2 className="text-sm font-semibold text-ink flex items-center gap-2">
            <Brain className="w-4 h-4 text-accent" />
            Indexed Memory &amp; Source Library ({filteredItems.length})
          </h2>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-ink-muted absolute left-2.5 top-2.5" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search memory…"
                className="pl-8 pr-3 py-1.5 rounded-md border border-line bg-canvas text-xs text-ink"
              />
            </div>

            <select
              aria-label="Filter by verification status"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="rounded-md border border-line bg-canvas px-2.5 py-1.5 text-xs text-ink"
            >
              <option value="all">All Active Memory</option>
              <option value="approved_fact">Verified Facts Only</option>
              <option value="imported_source">Imported Sources</option>
              <option value="ai_suggestion">AI Suggestions (Unverified)</option>
              <option value="archived">Archived</option>
            </select>
          </div>
        </div>

        {filteredItems.length === 0 ? (
          <EmptyState
            icon={Brain}
            title="No matching Company Brain records"
            description="Add company notes, decisions, or files above—or run a workflow to populate AI-suggested summaries."
          />
        ) : (
          <div className="divide-y divide-line">
            {filteredItems.map((item) => (
              <div
                key={item.id}
                className="py-3.5 first:pt-1 last:pb-1 flex flex-col sm:flex-row sm:items-start justify-between gap-3"
              >
                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <StatusBadge status={item.status} />
                    <span className="px-1.5 py-0.2 rounded bg-canvas-subtle border border-line text-[10px] uppercase font-mono text-ink-muted">
                      {item.item_type}
                    </span>
                    <h3 className="text-xs font-semibold text-ink">{item.title}</h3>
                  </div>
                  <p className="text-xs text-ink-secondary leading-relaxed">
                    {truncate(item.content_text, 240)}
                  </p>
                  <p className="text-[11px] text-ink-muted">
                    {item.source_name ? `Source: ${item.source_name} · ` : ''}
                    Updated {formatRelativeTime(item.updated_at)}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                  {item.status !== 'approved_fact' && (
                    <button
                      type="button"
                      onClick={() => handleChangeStatus(item, 'approved_fact')}
                      title="Verify as official company truth"
                      className="inline-flex items-center gap-1 px-2 py-1 rounded border border-emerald-200 bg-emerald-50 text-emerald-800 text-[11px] font-medium hover:bg-emerald-100"
                    >
                      <CheckCircle2 className="w-3 h-3" />
                      Verify Fact
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      setEditingItem(item);
                      setEditTitle(item.title);
                      setEditContent(item.content_text);
                    }}
                    className="p-1.5 rounded border border-line text-ink-secondary hover:text-ink hover:bg-canvas-subtle"
                    title="Edit item"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                  </button>
                  {item.status !== 'archived' && (
                    <button
                      type="button"
                      onClick={() => handleChangeStatus(item, 'archived')}
                      className="p-1.5 rounded border border-line text-ink-secondary hover:text-ink hover:bg-canvas-subtle"
                      title="Archive item"
                    >
                      <Archive className="w-3.5 h-3.5" />
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(item)}
                    className="p-1.5 rounded border border-line text-ink-secondary hover:text-red-600 hover:bg-red-50"
                    title="Delete item"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Edit Modal */}
      {editingItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-ink/30 backdrop-blur-[1px]">
          <form
            onSubmit={handleSaveEdit}
            className="bg-canvas border border-line rounded-lg shadow-card max-w-lg w-full p-5 space-y-3"
          >
            <h3 className="text-sm font-semibold text-ink">Edit Company Brain Item</h3>
            <div>
              <label className="block text-xs font-medium text-ink mb-1">Title</label>
              <input
                type="text"
                required
                value={editTitle}
                onChange={(e) => setEditTitle(e.target.value)}
                className="w-full rounded-md border border-line px-3 py-2 text-xs text-ink"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-ink mb-1">Content</label>
              <textarea
                rows={6}
                required
                value={editContent}
                onChange={(e) => setEditContent(e.target.value)}
                className="w-full rounded-md border border-line px-3 py-2 text-xs text-ink"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditingItem(null)}
                className="px-3 py-1.5 rounded border border-line text-xs font-medium text-ink"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={savingEdit}
                className="px-3.5 py-1.5 rounded bg-accent text-white text-xs font-semibold"
              >
                {savingEdit ? 'Saving…' : 'Save & Re-Index'}
              </button>
            </div>
          </form>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Knowledge Item"
        description={`Permanently remove "${deleteTarget?.title}" and its indexed chunks from the Company Brain?`}
        confirmLabel="Delete Permanently"
        loading={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
