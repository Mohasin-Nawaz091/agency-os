'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Activity, Building2, CheckCircle2, Loader2, Plus, Shield } from 'lucide-react';
import { useToast } from '@/components/ui/toast';
import { slugify } from '@/lib/utils';
import type { AIProviderName, MemberRole, Organization } from '@/types/database';
import type { ProviderHealthStatus } from '@/lib/ai/types';

interface SettingsClientProps {
  userEmail: string | null;
  activeOrg: Organization | null;
  activeRole: MemberRole | null;
  organizations: Organization[];
  initialProviders: ProviderHealthStatus[];
  supabaseConfigured: boolean;
}

export function SettingsClient({
  userEmail,
  activeOrg,
  activeRole,
  organizations,
  initialProviders,
  supabaseConfigured,
}: SettingsClientProps) {
  const router = useRouter();
  const { toast } = useToast();

  const [providers, setProviders] = useState<ProviderHealthStatus[]>(initialProviders);
  const [probing, setProbing] = useState(false);
  const [testingFailover, setTestingFailover] = useState(false);
  const [failoverReport, setFailoverReport] = useState<string | null>(null);

  const [newOrgName, setNewOrgName] = useState('');
  const [creatingOrg, setCreatingOrg] = useState(false);

  async function handleLiveProbe() {
    setProbing(true);
    try {
      const res = await fetch('/api/health/providers?probe=1');
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Health check failed');
      setProviders(data.providers);
      toast({ title: 'Provider connectivity verified', variant: 'success' });
    } catch (err) {
      toast({
        title: 'Health probe error',
        description: err instanceof Error ? err.message : 'Unexpected error',
        variant: 'error',
      });
    } finally {
      setProbing(false);
    }
  }

  async function handleTestFailover(simulateOn?: AIProviderName) {
    setTestingFailover(true);
    setFailoverReport(null);
    try {
      const res = await fetch('/api/health/providers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ simulateFailureOn: simulateOn }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failover test failed');
      const attempts = (data.usage?.attempted_providers || [])
        .map(
          (a: { provider: string; outcome: string; error_category?: string }) =>
            `${a.provider.toUpperCase()}: ${a.outcome}${
              a.error_category ? ` (${a.error_category})` : ''
            }`
        )
        .join(' → ');
      setFailoverReport(
        `Resolved via ${data.provider.toUpperCase()} (${data.model}). Route trace: ${attempts}`
      );
      toast({ title: 'Provider routing & failover verified', variant: 'success' });
    } catch (err) {
      setFailoverReport(err instanceof Error ? err.message : 'Failover test failed');
    } finally {
      setTestingFailover(false);
    }
  }

  async function handleCreateWorkspace(e: React.FormEvent) {
    e.preventDefault();
    if (newOrgName.trim().length < 2) return;
    setCreatingOrg(true);
    try {
      const res = await fetch('/api/organizations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: newOrgName.trim(),
          slug: slugify(newOrgName.trim()),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not create workspace');
      setNewOrgName('');
      toast({
        title: `Switched to ${data.organization.name}`,
        variant: 'success',
      });
      router.refresh();
    } catch (err) {
      toast({
        title: 'Workspace creation failed',
        description: err instanceof Error ? err.message : 'Unexpected error',
        variant: 'error',
      });
    } finally {
      setCreatingOrg(false);
    }
  }

  const configuredPrimary = providers.find((p) => p.configured)?.provider;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold tracking-tight text-ink">
          Workspace &amp; Provider Diagnostics
        </h1>
        <p className="text-xs text-ink-secondary mt-0.5">
          Organization isolation (RLS), server-only AI provider status, and automatic failover
          verification.
        </p>
      </div>

      {/* AI Provider Health & Failover Card */}
      <section className="bg-canvas border border-line rounded-lg p-5 shadow-subtle space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-semibold text-ink flex items-center gap-2">
              <Activity className="w-4 h-4 text-accent" />
              AI Provider Routing &amp; Failover Readiness
            </h2>
            <p className="text-xs text-ink-secondary">
              API keys are read strictly on the server and never sent to the browser.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={probing}
              onClick={handleLiveProbe}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-line bg-canvas text-xs font-medium text-ink hover:bg-canvas-subtle"
            >
              {probing && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              Run Live Health Check
            </button>
            {configuredPrimary && (
              <button
                type="button"
                disabled={testingFailover}
                onClick={() => handleTestFailover(configuredPrimary)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-ink text-white text-xs font-semibold hover:bg-ink/90"
              >
                {testingFailover && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                Test {configuredPrimary.toUpperCase()} Quota Failover
              </button>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {providers.map((p) => (
            <div
              key={p.provider}
              className="border border-line rounded-md p-3.5 bg-canvas-subtle/50 space-y-1.5"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase text-ink">{p.provider}</span>
                <span
                  className={`px-2 py-0.5 rounded text-[10px] font-medium border ${
                    p.reachable === true
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                      : p.reachable === false
                        ? 'bg-red-50 text-red-700 border-red-200'
                        : p.configured
                          ? 'bg-blue-50 text-blue-700 border-blue-200'
                          : 'bg-zinc-100 text-zinc-500 border-zinc-200'
                  }`}
                >
                  {p.reachable === true
                    ? `Reachable (${p.latencyMs}ms)`
                    : p.reachable === false
                      ? p.errorCategory || 'Error'
                      : p.configured
                        ? 'Key Set'
                        : 'Not Configured'}
                </span>
              </div>
              <p className="text-[11px] text-ink-muted">
                Economical: <code className="font-mono">{p.defaultEconomicalModel}</code>
              </p>
              <p className="text-[11px] text-ink-muted">
                Quality: <code className="font-mono">{p.defaultQualityModel}</code>
              </p>
              {p.message && <p className="text-[11px] text-ink-secondary pt-1">{p.message}</p>}
            </div>
          ))}
        </div>

        {failoverReport && (
          <div className="p-3 rounded-md bg-canvas-subtle border border-line text-xs text-ink font-mono">
            {failoverReport}
          </div>
        )}
      </section>

      {/* Workspace & Multi-Org Management */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <section className="bg-canvas border border-line rounded-lg p-5 shadow-subtle space-y-3">
          <h2 className="text-sm font-semibold text-ink flex items-center gap-2">
            <Shield className="w-4 h-4 text-emerald-600" />
            Active Workspace &amp; Security
          </h2>
          <dl className="space-y-2 text-xs">
            <div className="flex justify-between py-1 border-b border-line-subtle">
              <dt className="text-ink-muted">Signed-in User</dt>
              <dd className="font-medium text-ink">{userEmail || 'Not signed in'}</dd>
            </div>
            <div className="flex justify-between py-1 border-b border-line-subtle">
              <dt className="text-ink-muted">Active Organization</dt>
              <dd className="font-medium text-ink">{activeOrg?.name || 'None'}</dd>
            </div>
            <div className="flex justify-between py-1 border-b border-line-subtle">
              <dt className="text-ink-muted">Your Role</dt>
              <dd className="font-medium text-ink capitalize">{activeRole || '—'}</dd>
            </div>
            <div className="flex justify-between py-1">
              <dt className="text-ink-muted">Supabase RLS Isolation</dt>
              <dd className="font-medium text-emerald-700 inline-flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5" />
                {supabaseConfigured ? 'Enforced per organization_id' : 'Pending Supabase Env'}
              </dd>
            </div>
          </dl>
        </section>

        <section className="bg-canvas border border-line rounded-lg p-5 shadow-subtle space-y-3">
          <h2 className="text-sm font-semibold text-ink flex items-center gap-2">
            <Building2 className="w-4 h-4 text-accent" />
            Create Additional Organization ({organizations.length} active)
          </h2>
          <p className="text-xs text-ink-secondary">
            Test multi-tenant RLS isolation by creating a second workspace and switching via the
            sidebar selector.
          </p>
          <form onSubmit={handleCreateWorkspace} className="flex gap-2 pt-1">
            <input
              type="text"
              required
              minLength={2}
              value={newOrgName}
              onChange={(e) => setNewOrgName(e.target.value)}
              placeholder="New organization name…"
              className="flex-1 rounded-md border border-line bg-canvas px-3 py-2 text-xs text-ink"
            />
            <button
              type="submit"
              disabled={creatingOrg || !supabaseConfigured}
              className="inline-flex items-center gap-1 px-3.5 py-2 rounded-md bg-accent text-white text-xs font-semibold hover:bg-accent-hover disabled:opacity-50"
            >
              <Plus className="w-3.5 h-3.5" />
              Create
            </button>
          </form>
        </section>
      </div>
    </div>
  );
}
