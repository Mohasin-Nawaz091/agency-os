import React from 'react';
import { ProjectsClient } from '@/components/projects/projects-client';
import { WorkspaceOnboarding } from '@/components/workspace/workspace-onboarding';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { getWorkspaceContext } from '@/lib/workspace';
import type { Project } from '@/types/database';

export default async function ProjectsPage() {
  const ctx = await getWorkspaceContext();
  if (!ctx.activeOrg) {
    return <WorkspaceOnboarding />;
  }

  let projects: Project[] = [];
  const supabase = await createSupabaseServerClient();
  if (supabase) {
    const { data } = await supabase
      .from('projects')
      .select('*')
      .eq('organization_id', ctx.activeOrg.id)
      .order('created_at', { ascending: false });
    projects = ((data as Project[] | null) ?? []);
  }

  return <ProjectsClient organizationId={ctx.activeOrg.id} initialProjects={projects} />;
}
