import React from 'react';
import { CommandCenterClient } from '@/components/dashboard/command-center-client';
import { WorkspaceOnboarding } from '@/components/workspace/workspace-onboarding';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { getWorkspaceContext } from '@/lib/workspace';
import type {
  ActivityLog,
  AgentRecord,
  ApprovalItem,
  CompanyProfile,
  Deliverable,
  Project,
  Workflow,
} from '@/types/database';

export default async function CommandCenterPage() {
  const ctx = await getWorkspaceContext();

  if (ctx.supabaseConfigured && ctx.user && !ctx.activeOrg) {
    return <WorkspaceOnboarding />;
  }

  let companyProfile: CompanyProfile | null = null;
  let knowledgeCount = 0;
  let projects: Project[] = [];
  let agents: AgentRecord[] = [];
  let workflows: Workflow[] = [];
  let deliverables: Deliverable[] = [];
  let pendingApprovals: ApprovalItem[] = [];
  let activityLogs: ActivityLog[] = [];

  if (ctx.supabaseConfigured && ctx.activeOrg) {
    const supabase = await createSupabaseServerClient();
    if (supabase) {
      const orgId = ctx.activeOrg.id;
      const [
        profileRes,
        knowledgeRes,
        projectsRes,
        agentsRes,
        workflowsRes,
        deliverablesRes,
        approvalsRes,
        logsRes,
      ] = await Promise.all([
        supabase
          .from('company_profiles')
          .select('*')
          .eq('organization_id', orgId)
          .maybeSingle(),
        supabase
          .from('knowledge_items')
          .select('id', { count: 'exact', head: true })
          .eq('organization_id', orgId)
          .neq('status', 'archived'),
        supabase
          .from('projects')
          .select('*')
          .eq('organization_id', orgId)
          .neq('status', 'archived')
          .order('created_at', { ascending: false })
          .limit(30),
        supabase
          .from('agents')
          .select('*')
          .eq('organization_id', orgId)
          .order('created_at', { ascending: true }),
        supabase
          .from('workflows')
          .select('*')
          .eq('organization_id', orgId)
          .order('created_at', { ascending: false })
          .limit(12),
        supabase
          .from('deliverables')
          .select('*')
          .eq('organization_id', orgId)
          .order('created_at', { ascending: false })
          .limit(8),
        supabase
          .from('approvals')
          .select('*')
          .eq('organization_id', orgId)
          .eq('status', 'pending')
          .order('created_at', { ascending: false })
          .limit(8),
        supabase
          .from('activity_logs')
          .select('*')
          .eq('organization_id', orgId)
          .order('created_at', { ascending: false })
          .limit(15),
      ]);

      companyProfile = (profileRes.data as CompanyProfile | null) ?? null;
      knowledgeCount = knowledgeRes.count ?? 0;
      projects = (projectsRes.data as Project[] | null) ?? [];
      agents = (agentsRes.data as AgentRecord[] | null) ?? [];
      workflows = (workflowsRes.data as Workflow[] | null) ?? [];
      deliverables = (deliverablesRes.data as Deliverable[] | null) ?? [];
      pendingApprovals = (approvalsRes.data as ApprovalItem[] | null) ?? [];
      activityLogs = (logsRes.data as ActivityLog[] | null) ?? [];
    }
  }

  const companyProfileComplete = Boolean(
    companyProfile &&
      (companyProfile.description.trim() ||
        companyProfile.services.trim() ||
        companyProfile.target_audience.trim())
  );

  return (
    <CommandCenterClient
      organizationId={ctx.activeOrg?.id ?? null}
      organizationName={ctx.activeOrg?.name ?? null}
      companyProfileComplete={companyProfileComplete}
      knowledgeCount={knowledgeCount}
      projects={projects}
      agents={agents}
      workflows={workflows}
      deliverables={deliverables}
      pendingApprovals={pendingApprovals}
      activityLogs={activityLogs}
      configuredProviders={ctx.configuredProviders}
      supabaseConfigured={ctx.supabaseConfigured}
    />
  );
}
