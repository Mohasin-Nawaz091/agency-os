import React from 'react';
import { SettingsClient } from '@/components/settings/settings-client';
import { getProviderHealth } from '@/lib/ai';
import { getWorkspaceContext } from '@/lib/workspace';

export default async function SettingsPage() {
  const [ctx, providers] = await Promise.all([
    getWorkspaceContext(),
    getProviderHealth(false),
  ]);

  return (
    <SettingsClient
      userEmail={ctx.user?.email ?? null}
      activeOrg={ctx.activeOrg}
      activeRole={ctx.activeRole}
      organizations={ctx.organizations}
      initialProviders={providers}
      supabaseConfigured={ctx.supabaseConfigured}
    />
  );
}
