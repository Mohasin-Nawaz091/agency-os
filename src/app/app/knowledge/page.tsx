import React from 'react';
import { KnowledgeLibraryClient } from '@/components/knowledge/knowledge-library-client';
import { WorkspaceOnboarding } from '@/components/workspace/workspace-onboarding';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { getWorkspaceContext } from '@/lib/workspace';
import type { CompanyProfile, KnowledgeItem, Project } from '@/types/database';

export default async function KnowledgePage() {
  const ctx = await getWorkspaceContext();

  if (!ctx.activeOrg) {
    return <WorkspaceOnboarding />;
  }

  let profile: CompanyProfile | null = null;
  let items: KnowledgeItem[] = [];
  let projects: Project[] = [];

  const supabase = await createSupabaseServerClient();
  if (supabase) {
    const orgId = ctx.activeOrg.id;
    const [profileRes, itemsRes, projectsRes] = await Promise.all([
      supabase
        .from('company_profiles')
        .select('*')
        .eq('organization_id', orgId)
        .maybeSingle(),
      supabase
        .from('knowledge_items')
        .select('*')
        .eq('organization_id', orgId)
        .order('updated_at', { ascending: false })
        .limit(60),
      supabase
        .from('projects')
        .select('*')
        .eq('organization_id', orgId)
        .neq('status', 'archived')
        .order('created_at', { ascending: false }),
    ]);

    profile = (profileRes.data as CompanyProfile | null) ?? null;
    items = (itemsRes.data as KnowledgeItem[] | null) ?? [];
    projects = (projectsRes.data as Project[] | null) ?? [];
  }

  return (
    <KnowledgeLibraryClient
      organizationId={ctx.activeOrg.id}
      initialProfile={profile}
      initialItems={items}
      projects={projects}
    />
  );
}
