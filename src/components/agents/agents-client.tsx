'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Loader2, Save, Users } from 'lucide-react';
import { EmptyState } from '@/components/ui/primitives';
import { useToast } from '@/components/ui/toast';
import type { AgentRecord } from '@/types/database';

export function AgentsClient({
  initialAgents,
  configuredProviders,
}: {
  initialAgents: AgentRecord[];
  configuredProviders: string[];
}) {
  const router = useRouter();
  const { toast } = useToast();
  const [agents, setAgents] = useState<AgentRecord[]>(initialAgents);
  const [savingId, setSavingId] = useState<string | null>(null);

  function updateLocal(id: string, patch: Partial<AgentRecord>) {
    setAgents((prev) => prev.map((a) => (a.id === id ? { ...a, ...patch } : a)));
  }

  async function handleSave(agent: AgentRecord) {
    setSavingId(agent.id);
    try {
      const res = await fetch(`/api/agents/${agent.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          instructions: agent.instructions,
          provider: agent.provider,
          model: agent.model,
          maxOutputTokens: agent.max_output_tokens,
          isEnabled: agent.is_enabled,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to save agent');
      updateLocal(agent.id, data.agent);
      toast({ title: `${agent.name} configuration saved`, variant: 'success' });
      router.refresh();
    } catch (err) {
      toast({
        title: 'Save failed',
        description: err instanceof Error ? err.message : 'Unexpected error',
        variant: 'error',
      });
    } finally {
      setSavingId(null);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold tracking-tight text-ink">AI Workforce Directory</h1>
        <p className="text-xs text-ink-secondary mt-0.5">
          Configure role instructions, provider preferences, and output token budgets for your
          specialist agents. Active server providers:{' '}
          <strong>
            {configuredProviders.length > 0
              ? configuredProviders.join(', ').toUpperCase()
              : 'None configured'}
          </strong>
        </p>
      </div>

      {agents.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No workspace agents initialized"
          description="Sign in and create an organization workspace to initialize your CEO Coordinator, Research, Product, and Marketing agents."
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {agents.map((agent) => (
            <div
              key={agent.id}
              className="bg-canvas border border-line rounded-lg p-5 shadow-subtle space-y-3.5"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className="text-[10px] font-mono uppercase tracking-wider text-accent font-semibold">
                    {agent.role_key}
                  </span>
                  <h2 className="text-sm font-semibold text-ink">{agent.name}</h2>
                  <p className="text-xs text-ink-muted">{agent.role}</p>
                </div>
                {agent.role_key !== 'coordinator' && (
                  <label className="inline-flex items-center gap-1.5 text-xs text-ink-secondary cursor-pointer">
                    <input
                      type="checkbox"
                      checked={agent.is_enabled}
                      onChange={(e) => updateLocal(agent.id, { is_enabled: e.target.checked })}
                      className="rounded border-line"
                    />
                    Enabled
                  </label>
                )}
              </div>

              <div>
                <label className="block text-xs font-medium text-ink mb-1">
                  Role Instructions
                </label>
                <textarea
                  rows={3}
                  value={agent.instructions}
                  onChange={(e) => updateLocal(agent.id, { instructions: e.target.value })}
                  className="w-full rounded-md border border-line bg-canvas px-3 py-2 text-xs text-ink"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-ink mb-1">
                    Preferred Provider
                  </label>
                  <select
                    value={agent.provider}
                    onChange={(e) =>
                      updateLocal(agent.id, {
                        provider: e.target.value as AgentRecord['provider'],
                      })
                    }
                    className="w-full rounded-md border border-line bg-canvas px-2.5 py-1.5 text-xs text-ink"
                  >
                    <option value="auto">Auto (Primary + Failover)</option>
                    <option value="gemini">Gemini</option>
                    <option value="openai">OpenAI</option>
                    <option value="anthropic">Anthropic</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-ink mb-1">
                    Max Output Tokens
                  </label>
                  <input
                    type="number"
                    min={256}
                    max={8192}
                    step={100}
                    value={agent.max_output_tokens}
                    onChange={(e) =>
                      updateLocal(agent.id, { max_output_tokens: Number(e.target.value) || 1800 })
                    }
                    className="w-full rounded-md border border-line bg-canvas px-2.5 py-1.5 text-xs text-ink"
                  />
                </div>
              </div>

              <div className="pt-2 border-t border-line-subtle flex items-center justify-between">
                <span className="text-[11px] text-ink-muted">
                  Knowledge scope: {agent.allowed_knowledge_scope.join(', ')}
                </span>
                <button
                  type="button"
                  disabled={savingId === agent.id}
                  onClick={() => handleSave(agent)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-ink text-white text-xs font-semibold hover:bg-ink/90 disabled:opacity-50"
                >
                  {savingId === agent.id ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Save className="w-3.5 h-3.5" />
                  )}
                  Save Agent
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
