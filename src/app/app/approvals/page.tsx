import React from 'react';
import { ApprovalsClient } from '@/components/approvals/approvals-client';
import { WorkspaceOnboarding } from '@/components/workspace/workspace-onboarding';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { getWorkspaceContext } from '@/lib/workspace';
import type { ApprovalItem } from '@/types/database';

export default async function ApprovalsPage() {
  const ctx = await getWorkspaceContext();
  if (ctx.supabaseConfigured && ctx.user && !ctx.activeOrg) {
    return <WorkspaceOnboarding />;
  }

  let approvals: ApprovalItem[] = [];
  if (ctx.supabaseConfigured && ctx.activeOrg) {
    const supabase = await createSupabaseServerClient();
    if (supabase) {
      const { data } = await supabase
        .from('approvals')
        .select('*')
        .eq('organization_id', ctx.activeOrg.id)
        .order('created_at', { ascending: false })
        .limit(50);
      approvals = ((data as ApprovalItem[] | null) ?? []);
    }
  }

  return <ApprovalsClient initialApprovals={approvals} />;
}
