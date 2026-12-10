import React from 'react';
import { AgentsClient } from '@/components/agents/agents-client';
import { WorkspaceOnboarding } from '@/components/workspace/workspace-onboarding';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { getWorkspaceContext } from '@/lib/workspace';
import type { AgentRecord } from '@/types/database';

export default async function AgentsPage() {
  const ctx = await getWorkspaceContext();
  if (ctx.supabaseConfigured && ctx.user && !ctx.activeOrg) {
    return <WorkspaceOnboarding />;
  }

  let agents: AgentRecord[] = [];
  if (ctx.supabaseConfigured && ctx.activeOrg) {
    const supabase = await createSupabaseServerClient();
    if (supabase) {
      const { data } = await supabase
        .from('agents')
        .select('*')
        .eq('organization_id', ctx.activeOrg.id)
        .order('created_at', { ascending: true });
      agents = ((data as AgentRecord[] | null) ?? []);
    }
  }

  return (
    <AgentsClient
      initialAgents={agents}
      configuredProviders={ctx.configuredProviders}
    />
  );
}
