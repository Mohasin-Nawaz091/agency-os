-- ==============================================================================
-- AGENCY OS — Migration 0002: Row Level Security (RLS), Workspace Bootstrap RPC,
-- Supabase Storage Policies, and Realtime Publication
-- ==============================================================================

-- Membership helper functions (SECURITY DEFINER with restricted search_path)
create or replace function public.is_org_member(p_org_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.organization_members om
    where om.organization_id = p_org_id
      and om.user_id = auth.uid()
  );
$$;

create or replace function public.has_org_admin_role(p_org_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.organization_members om
    where om.organization_id = p_org_id
      and om.user_id = auth.uid()
      and om.role in ('owner', 'admin')
  );
$$;

-- Atomic Workspace Bootstrap RPC (creates organization, owner membership, profile, and 4 default agents)
create or replace function public.create_organization_workspace(
  p_name text,
  p_slug text
)
returns public.organizations
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user_id uuid := auth.uid();
  v_org public.organizations;
  v_final_slug text;
begin
  if v_user_id is null then
    raise exception 'Authentication required to create an organization workspace';
  end if;

  v_final_slug := lower(regexp_replace(trim(coalesce(p_slug, p_name)), '[^a-zA-Z0-9]+', '-', 'g'));
  v_final_slug := trim(both '-' from v_final_slug);
  if char_length(v_final_slug) < 2 then
    v_final_slug := 'workspace';
  end if;

  if exists (select 1 from public.organizations where slug = v_final_slug) then
    v_final_slug := v_final_slug || '-' || substr(replace(gen_random_uuid()::text, '-', ''), 1, 6);
  end if;

  insert into public.organizations (name, slug, created_by)
  values (trim(p_name), v_final_slug, v_user_id)
  returning * into v_org;

  insert into public.organization_members (organization_id, user_id, role)
  values (v_org.id, v_user_id, 'owner');

  insert into public.company_profiles (organization_id)
  values (v_org.id);

  insert into public.agents (organization_id, role_key, name, role, instructions, max_output_tokens)
  values
    (
      v_org.id,
      'coordinator',
      'Chief of Staff',
      'Coordinator & Workflow Architect',
      'Break founder objectives into a concise, dependency-ordered execution plan across Research, Product, and Marketing specialists without redundant work.',
      1200
    ),
    (
      v_org.id,
      'research',
      'Research Specialist',
      'Market, Customer & Competitor Analyst',
      'Synthesize market sizing, competitor positioning, and customer pain points strictly from verified context. Label all assumptions and unknowns explicitly; never fabricate statistics or citations.',
      2000
    ),
    (
      v_org.id,
      'product',
      'Product & Strategy Lead',
      'Business Strategy, PRD, SRS & Engineering Tasks',
      'Translate business objectives and research findings into actionable strategies, structured PRDs, SRS specifications, user stories, acceptance criteria, and prioritized tasks.',
      2400
    ),
    (
      v_org.id,
      'marketing',
      'Growth & Marketing Lead',
      'Positioning, Messaging & Launch Campaigns',
      'Craft differentiated brand positioning, messaging pillars, content calendars, and ready-to-review social launch drafts aligned with the organization brand voice.',
      2200
    );

  insert into public.activity_logs (organization_id, event_type, message)
  values (v_org.id, 'workspace_created', 'Workspace initialized with default AI workforce.');

  return v_org;
end;
$$;

grant execute on function public.create_organization_workspace(text, text) to authenticated;
grant execute on function public.is_org_member(uuid) to authenticated;
grant execute on function public.has_org_admin_role(uuid) to authenticated;
grant execute on function public.match_knowledge_chunks(uuid, vector, uuid, int, float) to authenticated;

-- ==============================================================================
-- Enable Row Level Security on All Tables
-- ==============================================================================
alter table public.organizations enable row level security;
alter table public.organization_members enable row level security;
alter table public.company_profiles enable row level security;
alter table public.projects enable row level security;
alter table public.agents enable row level security;
alter table public.workflows enable row level security;
alter table public.workflow_tasks enable row level security;
alter table public.workflow_task_dependencies enable row level security;
alter table public.conversations enable row level security;
alter table public.messages enable row level security;
alter table public.knowledge_items enable row level security;
alter table public.knowledge_chunks enable row level security;
alter table public.deliverables enable row level security;
alter table public.approvals enable row level security;
alter table public.activity_logs enable row level security;

-- Organizations policies
create policy "org_select_member" on public.organizations
  for select to authenticated
  using (public.is_org_member(id) or created_by = auth.uid());

create policy "org_insert_authenticated" on public.organizations
  for insert to authenticated
  with check (created_by = auth.uid());

create policy "org_update_admin" on public.organizations
  for update to authenticated
  using (public.has_org_admin_role(id))
  with check (public.has_org_admin_role(id));

create policy "org_delete_owner" on public.organizations
  for delete to authenticated
  using (created_by = auth.uid());

-- Organization Members policies
create policy "org_members_select" on public.organization_members
  for select to authenticated
  using (public.is_org_member(organization_id));

create policy "org_members_insert_admin" on public.organization_members
  for insert to authenticated
  with check (
    public.has_org_admin_role(organization_id)
    or (
      user_id = auth.uid()
      and exists (
        select 1 from public.organizations o
        where o.id = organization_id and o.created_by = auth.uid()
      )
    )
  );

create policy "org_members_update_admin" on public.organization_members
  for update to authenticated
  using (public.has_org_admin_role(organization_id))
  with check (public.has_org_admin_role(organization_id));

create policy "org_members_delete_admin" on public.organization_members
  for delete to authenticated
  using (public.has_org_admin_role(organization_id) or user_id = auth.uid());

-- Company Profiles policies
create policy "company_profiles_all_member" on public.company_profiles
  for all to authenticated
  using (public.is_org_member(organization_id))
  with check (public.is_org_member(organization_id));

-- Projects policies
create policy "projects_all_member" on public.projects
  for all to authenticated
  using (public.is_org_member(organization_id))
  with check (public.is_org_member(organization_id));

-- Agents policies (allow reading null-org templates or org-owned agents; mutations restricted to org members)
create policy "agents_select_member_or_template" on public.agents
  for select to authenticated
  using (organization_id is null or public.is_org_member(organization_id));

create policy "agents_mutate_member" on public.agents
  for all to authenticated
  using (organization_id is not null and public.is_org_member(organization_id))
  with check (organization_id is not null and public.is_org_member(organization_id));

-- Workflows policies
create policy "workflows_all_member" on public.workflows
  for all to authenticated
  using (public.is_org_member(organization_id))
  with check (public.is_org_member(organization_id));

-- Workflow Tasks policies
create policy "workflow_tasks_all_member" on public.workflow_tasks
  for all to authenticated
  using (public.is_org_member(organization_id))
  with check (public.is_org_member(organization_id));

-- Workflow Task Dependencies policies
create policy "workflow_task_deps_all_member" on public.workflow_task_dependencies
  for all to authenticated
  using (public.is_org_member(organization_id))
  with check (public.is_org_member(organization_id));

-- Conversations policies
create policy "conversations_all_member" on public.conversations
  for all to authenticated
  using (public.is_org_member(organization_id))
  with check (public.is_org_member(organization_id));

-- Messages policies
create policy "messages_all_member" on public.messages
  for all to authenticated
  using (public.is_org_member(organization_id))
  with check (public.is_org_member(organization_id));

-- Knowledge Items policies
create policy "knowledge_items_all_member" on public.knowledge_items
  for all to authenticated
  using (public.is_org_member(organization_id))
  with check (public.is_org_member(organization_id));

-- Knowledge Chunks policies
create policy "knowledge_chunks_all_member" on public.knowledge_chunks
  for all to authenticated
  using (public.is_org_member(organization_id))
  with check (public.is_org_member(organization_id));

-- Deliverables policies
create policy "deliverables_all_member" on public.deliverables
  for all to authenticated
  using (public.is_org_member(organization_id))
  with check (public.is_org_member(organization_id));

-- Approvals policies
create policy "approvals_all_member" on public.approvals
  for all to authenticated
  using (public.is_org_member(organization_id))
  with check (public.is_org_member(organization_id));

-- Activity Logs policies
create policy "activity_logs_all_member" on public.activity_logs
  for all to authenticated
  using (public.is_org_member(organization_id))
  with check (public.is_org_member(organization_id));

-- ==============================================================================
-- Supabase Storage Bucket & Org-Scoped Storage RLS Policies
-- Path convention: {organization_id}/{knowledge_item_id}/{filename}
-- ==============================================================================
insert into storage.buckets (id, name, public, file_size_limit)
values ('company-files', 'company-files', false, 10485760)
on conflict (id) do nothing;

create policy "company_files_select_member" on storage.objects
  for select to authenticated
  using (
    bucket_id = 'company-files'
    and (storage.foldername(name))[1] is not null
    and public.is_org_member(((storage.foldername(name))[1])::uuid)
  );

create policy "company_files_insert_member" on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'company-files'
    and (storage.foldername(name))[1] is not null
    and public.is_org_member(((storage.foldername(name))[1])::uuid)
  );

create policy "company_files_delete_member" on storage.objects
  for delete to authenticated
  using (
    bucket_id = 'company-files'
    and (storage.foldername(name))[1] is not null
    and public.is_org_member(((storage.foldername(name))[1])::uuid)
  );

-- ==============================================================================
-- Supabase Realtime Publication
-- ==============================================================================
do $$
begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime') then
    begin
      alter publication supabase_realtime add table public.workflows;
    exception when duplicate_object then null;
    end;
    begin
      alter publication supabase_realtime add table public.workflow_tasks;
    exception when duplicate_object then null;
    end;
    begin
      alter publication supabase_realtime add table public.deliverables;
    exception when duplicate_object then null;
    end;
    begin
      alter publication supabase_realtime add table public.approvals;
    exception when duplicate_object then null;
    end;
    begin
      alter publication supabase_realtime add table public.activity_logs;
    exception when duplicate_object then null;
    end;
  end if;
end $$;
