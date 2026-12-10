import { cookies } from 'next/headers';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { getConfiguredAIProviders, isSupabaseConfigured } from '@/lib/env';
import { slugify } from '@/lib/utils';
import type { MemberRole, Organization } from '@/types/database';

export const ACTIVE_ORG_COOKIE = 'agency_os_org_id';

export interface WorkspaceContext {
  supabaseConfigured: boolean;
  configuredProviders: string[];
  user: {
    id: string;
    email: string | null;
    fullName: string | null;
  } | null;
  organizations: Organization[];
  activeOrg: Organization | null;
  activeRole: MemberRole | null;
  pendingApprovalsCount: number;
}

export async function getWorkspaceContext(): Promise<WorkspaceContext> {
  const supabaseConfigured = isSupabaseConfigured();
  const { providers: configuredProviders } = getConfiguredAIProviders();

  if (!supabaseConfigured) {
    return {
      supabaseConfigured: false,
      configuredProviders,
      user: null,
      organizations: [],
      activeOrg: null,
      activeRole: null,
      pendingApprovalsCount: 0,
    };
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return {
      supabaseConfigured: false,
      configuredProviders,
      user: null,
      organizations: [],
      activeOrg: null,
      activeRole: null,
      pendingApprovalsCount: 0,
    };
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return {
      supabaseConfigured: true,
      configuredProviders,
      user: null,
      organizations: [],
      activeOrg: null,
      activeRole: null,
      pendingApprovalsCount: 0,
    };
  }

  // Load memberships & organizations via RLS
  const { data: memberships } = await supabase
    .from('organization_members')
    .select('role, organization_id, organizations (*)')
    .eq('user_id', user.id)
    .order('created_at', { ascending: true });

  const orgEntries: Array<{ org: Organization; role: MemberRole }> = [];
  if (memberships) {
    for (const row of memberships as unknown as Array<{
      role: MemberRole;
      organizations: Organization | Organization[] | null;
    }>) {
      const orgObj = Array.isArray(row.organizations) ? row.organizations[0] : row.organizations;
      if (orgObj) {
        orgEntries.push({ org: orgObj, role: row.role });
      }
    }
  }

  // Auto-bootstrap initial workspace if user signed up with initial_organization_name and has 0 orgs
  const initialOrgName =
    typeof user.user_metadata?.initial_organization_name === 'string'
      ? user.user_metadata.initial_organization_name.trim()
      : '';

  if (orgEntries.length === 0 && initialOrgName.length >= 2) {
    const { data: createdOrg } = await supabase.rpc('create_organization_workspace', {
      p_name: initialOrgName,
      p_slug: slugify(initialOrgName),
    });
    if (createdOrg) {
      orgEntries.push({ org: createdOrg as Organization, role: 'owner' });
    }
  }

  const organizations = orgEntries.map((e) => e.org);
  const cookieStore = await cookies();
  const preferredOrgId = cookieStore.get(ACTIVE_ORG_COOKIE)?.value;

  const activeEntry =
    orgEntries.find((e) => e.org.id === preferredOrgId) ?? orgEntries[0] ?? null;

  let pendingApprovalsCount = 0;
  if (activeEntry) {
    const { count } = await supabase
      .from('approvals')
      .select('id', { count: 'exact', head: true })
      .eq('organization_id', activeEntry.org.id)
      .eq('status', 'pending');
    pendingApprovalsCount = count ?? 0;
  }

  return {
    supabaseConfigured: true,
    configuredProviders,
    user: {
      id: user.id,
      email: user.email ?? null,
      fullName:
        typeof user.user_metadata?.full_name === 'string' ? user.user_metadata.full_name : null,
    },
    organizations,
    activeOrg: activeEntry?.org ?? null,
    activeRole: activeEntry?.role ?? null,
    pendingApprovalsCount,
  };
}
