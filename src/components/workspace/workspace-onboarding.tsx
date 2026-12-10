'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Building2, Loader2, Plus } from 'lucide-react';
import { useToast } from '@/components/ui/toast';
import { slugify } from '@/lib/utils';

export function WorkspaceOnboarding() {
  const router = useRouter();
  const { toast } = useToast();
  const [name, setName] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    if (name.trim().length < 2) return;
    setLoading(true);
    try {
      const res = await fetch('/api/organizations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          slug: slugify(name.trim()),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Could not create organization');
      }
      toast({
        title: 'Workspace initialized',
        description: `${data.organization.name} is ready with four default AI agents.`,
        variant: 'success',
      });
      router.refresh();
    } catch (err) {
      toast({
        title: 'Failed to create workspace',
        description: err instanceof Error ? err.message : 'Unexpected error',
        variant: 'error',
      });
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-md mx-auto my-12 bg-canvas border border-line rounded-lg p-6 shadow-card">
      <div className="w-9 h-9 rounded-md bg-canvas-muted border border-line flex items-center justify-center text-ink mb-4">
        <Building2 className="w-4 h-4" />
      </div>
      <h2 className="text-base font-semibold text-ink">Create your organization workspace</h2>
      <p className="text-xs text-ink-secondary mt-1 leading-relaxed">
        Workspaces isolate your Company Brain, uploaded documents, workflows, and approvals using
        Supabase Row Level Security.
      </p>
      <form onSubmit={handleCreate} className="mt-4 space-y-3">
        <div>
          <label htmlFor="onboard-org-name" className="block text-xs font-medium text-ink mb-1">
            Organization Name
          </label>
          <input
            id="onboard-org-name"
            type="text"
            required
            minLength={2}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Crescent Digital Agency"
            className="w-full rounded-md border border-line bg-canvas px-3 py-2 text-sm text-ink placeholder:text-ink-muted focus:border-accent"
          />
        </div>
        <button
          type="submit"
          disabled={loading || name.trim().length < 2}
          className="w-full inline-flex items-center justify-center gap-2 px-4 py-2 rounded-md bg-accent text-white text-xs font-semibold hover:bg-accent-hover disabled:opacity-50"
        >
          {loading ? (
            <>
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
              Initializing…
            </>
          ) : (
            <>
              <Plus className="w-3.5 h-3.5" />
              Initialize Workspace
            </>
          )}
        </button>
      </form>
    </div>
  );
}
