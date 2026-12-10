'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { FolderKanban, Loader2, Plus } from 'lucide-react';
import { EmptyState, StatusBadge } from '@/components/ui/primitives';
import { useToast } from '@/components/ui/toast';
import { formatRelativeTime } from '@/lib/utils';
import type { Project, ProjectStatus } from '@/types/database';

export function ProjectsClient({
  organizationId,
  initialProjects,
}: {
  organizationId: string;
  initialProjects: Project[];
}) {
  const router = useRouter();
  const { toast } = useToast();
  const [projects, setProjects] = useState<Project[]>(initialProjects);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [creating, setCreating] = useState(false);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setCreating(true);
    try {
      const res = await fetch('/api/projects', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          organizationId,
          name: name.trim(),
          description: description.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to create project');
      setProjects((prev) => [data.project, ...prev]);
      setName('');
      setDescription('');
      toast({ title: 'Project created', variant: 'success' });
      router.refresh();
    } catch (err) {
      toast({
        title: 'Project creation failed',
        description: err instanceof Error ? err.message : 'Unexpected error',
        variant: 'error',
      });
    } finally {
      setCreating(false);
    }
  }

  async function handleStatusChange(id: string, status: ProjectStatus) {
    const res = await fetch('/api/projects', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, status }),
    });
    if (res.ok) {
      const data = await res.json();
      setProjects((prev) => prev.map((p) => (p.id === id ? data.project : p)));
      toast({ title: `Project marked ${status}`, variant: 'success' });
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold tracking-tight text-ink">Projects &amp; Contexts</h1>
        <p className="text-xs text-ink-secondary mt-0.5">
          Scope workflows, Company Brain documents, and deliverables to specific client engagements
          or initiatives.
        </p>
      </div>

      <form
        onSubmit={handleCreate}
        className="bg-canvas border border-line rounded-lg p-4 shadow-subtle flex flex-col sm:flex-row items-stretch sm:items-end gap-3"
      >
        <div className="flex-1">
          <label className="block text-xs font-medium text-ink mb-1">Project Name</label>
          <input
            type="text"
            required
            minLength={2}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Pakistan SME Agency Launch Q1"
            className="w-full rounded-md border border-line bg-canvas px-3 py-2 text-xs text-ink"
          />
        </div>
        <div className="flex-[1.5]">
          <label className="block text-xs font-medium text-ink mb-1">Context Summary</label>
          <input
            type="text"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Goals, deliverables, client constraints…"
            className="w-full rounded-md border border-line bg-canvas px-3 py-2 text-xs text-ink"
          />
        </div>
        <button
          type="submit"
          disabled={creating}
          className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-md bg-accent text-white text-xs font-semibold hover:bg-accent-hover disabled:opacity-50 shrink-0"
        >
          {creating ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Plus className="w-3.5 h-3.5" />}
          Create Project
        </button>
      </form>

      {projects.length === 0 ? (
        <EmptyState
          icon={FolderKanban}
          title="No projects created yet"
          description="Create a project above to organize workflows and knowledge items by client or launch initiative."
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {projects.map((proj) => (
            <div
              key={proj.id}
              className="bg-canvas border border-line rounded-lg p-4 shadow-subtle flex flex-col justify-between gap-3"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-sm font-semibold text-ink">{proj.name}</h2>
                  <StatusBadge status={proj.status} />
                </div>
                <p className="text-xs text-ink-secondary mt-1">
                  {proj.description || 'No project description provided.'}
                </p>
              </div>
              <div className="pt-2 border-t border-line-subtle flex items-center justify-between text-xs">
                <span className="text-[11px] text-ink-muted">
                  Created {formatRelativeTime(proj.created_at)}
                </span>
                <select
                  aria-label="Update project status"
                  value={proj.status}
                  onChange={(e) => handleStatusChange(proj.id, e.target.value as ProjectStatus)}
                  className="rounded border border-line bg-canvas px-2 py-1 text-[11px] text-ink"
                >
                  <option value="planning">Planning</option>
                  <option value="active">Active</option>
                  <option value="paused">Paused</option>
                  <option value="completed">Completed</option>
                  <option value="archived">Archived</option>
                </select>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
