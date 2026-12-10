import React from 'react';
import { AppShell } from '@/components/layout/app-shell';
import { SetupBanner } from '@/components/layout/setup-banner';
import { ToastProvider } from '@/components/ui/toast';
import { getWorkspaceContext } from '@/lib/workspace';

export const dynamic = 'force-dynamic';

export default async function WorkspaceAppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const ctx = await getWorkspaceContext();

  return (
    <ToastProvider>
      <AppShell
        userEmail={ctx.user?.email}
        organizations={ctx.organizations}
        activeOrg={ctx.activeOrg}
        pendingApprovalsCount={ctx.pendingApprovalsCount}
        supabaseConfigured={ctx.supabaseConfigured}
        configuredProviders={ctx.configuredProviders}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <SetupBanner
            supabaseConfigured={ctx.supabaseConfigured}
            configuredProviders={ctx.configuredProviders}
          />
          {children}
        </div>
      </AppShell>
    </ToastProvider>
  );
}
