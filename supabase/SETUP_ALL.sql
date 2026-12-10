-- ==============================================================================
-- AGENCY OS — COMPLETE ONE-CLICK SUPABASE SETUP SCRIPT
-- Paste this entire file into Supabase Dashboard -> SQL Editor and click "Run".
-- Safe to run multiple times (idempotent).
-- ==============================================================================

create extension if not exists "pgcrypto";
create extension if not exists "vector";

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = timezone('utc', now());
  return new;
end;
$$;

-- 1. Organizations
create table if not exists public.organizations (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(trim(name)) >= 2),
  slug text not null unique check (char_length(trim(slug)) >= 2),
  created_by uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

drop trigger if exists trg_organizations_updated_at on public.organizations;
create trigger trg_organizations_updated_at
before update on public.organizations
for each row execute function public.set_updated_at();

-- 2. Organization Members
create table if not exists public.organization_members (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null default 'member' check (role in ('owner', 'admin', 'member')),
  created_at timestamptz not null default timezone('utc', now()),
  unique (organization_id, user_id)
);

-- 3. Company Profiles
create table if not exists public.company_profiles (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null unique references public.organizations(id) on delete cascade,
  description text not null default '',
  industry text not null default '',
  services text not null default '',
  target_audience text not null default '',
  brand_voice text not null default '',
  goals text not null default '',
  compact_summary text,
  updated_at timestamptz not null default timezone('utc', now())
);

drop trigger if exists trg_company_profiles_updated_at on public.company_profiles;
create trigger trg_company_profiles_updated_at
before update on public.company_profiles
for each row execute function public.set_updated_at();

-- 4. Projects
create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  name text not null check (char_length(trim(name)) >= 2),
  description text not null default '',
  status text not null default 'active' check (status in ('planning', 'active', 'paused', 'completed', 'archived')),
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

drop trigger if exists trg_projects_updated_at on public.projects;
create trigger trg_projects_updated_at
before update on public.projects
for each row execute function public.set_updated_at();

-- 5. Agents
create table if not exists public.agents (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid references public.organizations(id) on delete cascade,
  role_key text not null check (role_key in ('coordinator', 'research', 'product', 'marketing')),
  name text not null,
  role text not null,
  instructions text not null,
  allowed_knowledge_scope text[] not null default array['approved_fact', 'imported_source']::text[],
  provider text not null default 'auto' check (provider in ('auto', 'gemini', 'openai', 'anthropic')),
  model text not null default 'auto',
  max_output_tokens integer not null default 1800 check (max_output_tokens between 256 and 8192),
  is_enabled boolean not null default true,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  unique (organization_id, role_key)
);

drop trigger if exists trg_agents_updated_at on public.agents;
create trigger trg_agents_updated_at
before update on public.agents
for each row execute function public.set_updated_at();

-- 6. Workflows
create table if not exists public.workflows (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  project_id uuid references public.projects(id) on delete set null,
  created_by uuid references auth.users(id) on delete set null,
  title text not null,
  user_request text not null,
  execution_mode text not null default 'economical' check (execution_mode in ('economical', 'quality')),
  status text not null default 'queued' check (status in ('queued', 'running', 'waiting_approval', 'completed', 'failed', 'cancelled')),
  plan_json jsonb,
  summary text,
  usage_metadata jsonb,
  idempotency_key text not null,
  started_at timestamptz,
  completed_at timestamptz,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  unique (organization_id, idempotency_key)
);

drop trigger if exists trg_workflows_updated_at on public.workflows;
create trigger trg_workflows_updated_at
before update on public.workflows
for each row execute function public.set_updated_at();

-- 7. Workflow Tasks
create table if not exists public.workflow_tasks (
  id uuid primary key default gen_random_uuid(),
  workflow_id uuid not null references public.workflows(id) on delete cascade,
  organization_id uuid not null references public.organizations(id) on delete cascade,
  agent_id uuid references public.agents(id) on delete set null,
  agent_role text not null check (agent_role in ('research', 'product', 'marketing')),
  step_key text not null,
  title text not null,
  description text not null default '',
  deliverable_type text not null default 'research_report',
  requires_approval boolean not null default false,
  input_json jsonb not null default '{}'::jsonb,
  output_json jsonb,
  status text not null default 'queued' check (status in ('queued', 'running', 'waiting_approval', 'completed', 'failed', 'cancelled')),
  depends_on uuid[] not null default '{}'::uuid[],
  attempt_count integer not null default 0,
  provider text,
  model text,
  error_code text,
  error_message text,
  idempotency_key text not null unique,
  started_at timestamptz,
  completed_at timestamptz,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

drop trigger if exists trg_workflow_tasks_updated_at on public.workflow_tasks;
create trigger trg_workflow_tasks_updated_at
before update on public.workflow_tasks
for each row execute function public.set_updated_at();

-- 8. Workflow Task Dependencies
create table if not exists public.workflow_task_dependencies (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  workflow_id uuid not null references public.workflows(id) on delete cascade,
  task_id uuid not null references public.workflow_tasks(id) on delete cascade,
  depends_on_task_id uuid not null references public.workflow_tasks(id) on delete cascade,
  created_at timestamptz not null default timezone('utc', now()),
  unique (task_id, depends_on_task_id),
  check (task_id <> depends_on_task_id)
);

-- 9. Conversations
create table if not exists public.conversations (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  project_id uuid references public.projects(id) on delete set null,
  created_by uuid references auth.users(id) on delete set null,
  title text not null,
  rolling_summary text,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

drop trigger if exists trg_conversations_updated_at on public.conversations;
create trigger trg_conversations_updated_at
before update on public.conversations
for each row execute function public.set_updated_at();

-- 10. Messages
create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.conversations(id) on delete cascade,
  organization_id uuid not null references public.organizations(id) on delete cascade,
  role text not null check (role in ('user', 'assistant', 'system')),
  agent_id uuid references public.agents(id) on delete set null,
  content text not null,
  metadata_json jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default timezone('utc', now())
);

-- 11. Knowledge Items
create table if not exists public.knowledge_items (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  project_id uuid references public.projects(id) on delete set null,
  title text not null,
  item_type text not null check (item_type in ('note', 'file', 'decision', 'url', 'meeting')),
  source_name text,
  storage_path text,
  file_size_bytes bigint,
  mime_type text,
  content_text text not null default '',
  content_hash text not null,
  extraction_status text not null default 'ready' check (extraction_status in ('ready', 'processing', 'failed')),
  status text not null default 'imported_source' check (status in ('approved_fact', 'imported_source', 'ai_suggestion', 'archived')),
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

drop trigger if exists trg_knowledge_items_updated_at on public.knowledge_items;
create trigger trg_knowledge_items_updated_at
before update on public.knowledge_items
for each row execute function public.set_updated_at();

-- 12. Knowledge Chunks
create table if not exists public.knowledge_chunks (
  id uuid primary key default gen_random_uuid(),
  knowledge_item_id uuid not null references public.knowledge_items(id) on delete cascade,
  organization_id uuid not null references public.organizations(id) on delete cascade,
  chunk_index integer not null,
  content text not null,
  content_hash text not null,
  search_tsv tsvector generated always as (to_tsvector('english', coalesce(content, ''))) stored,
  embedding vector(768),
  metadata_json jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default timezone('utc', now()),
  unique (knowledge_item_id, chunk_index)
);

-- 13. Deliverables
create table if not exists public.deliverables (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  project_id uuid references public.projects(id) on delete set null,
  workflow_id uuid references public.workflows(id) on delete set null,
  task_id uuid references public.workflow_tasks(id) on delete set null,
  title text not null,
  deliverable_type text not null check (
    deliverable_type in (
      'research_report',
      'business_strategy',
      'project_brief',
      'prd',
      'srs',
      'user_stories',
      'marketing_strategy',
      'social_posts',
      'content_calendar',
      'decision_summary'
    )
  ),
  content_markdown text not null default '',
  sources_json jsonb not null default '[]'::jsonb,
  status text not null default 'draft' check (status in ('draft', 'in_review', 'approved', 'rejected')),
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

drop trigger if exists trg_deliverables_updated_at on public.deliverables;
create trigger trg_deliverables_updated_at
before update on public.deliverables
for each row execute function public.set_updated_at();

-- 14. Approvals
create table if not exists public.approvals (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  workflow_id uuid references public.workflows(id) on delete cascade,
  task_id uuid references public.workflow_tasks(id) on delete set null,
  deliverable_id uuid references public.deliverables(id) on delete set null,
  title text not null,
  action_type text not null,
  action_payload jsonb not null default '{}'::jsonb,
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  reviewer_notes text,
  reviewed_by uuid references auth.users(id) on delete set null,
  reviewed_at timestamptz,
  created_at timestamptz not null default timezone('utc', now())
);

-- 15. Activity Logs
create table if not exists public.activity_logs (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  workflow_id uuid references public.workflows(id) on delete cascade,
  task_id uuid references public.workflow_tasks(id) on delete set null,
  event_type text not null,
  message text not null,
  metadata_json jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default timezone('utc', now())
);

-- Indexes
create index if not exists idx_org_members_user on public.organization_members(user_id);
create index if not exists idx_org_members_org on public.organization_members(organization_id);
create index if not exists idx_projects_org_status on public.projects(organization_id, status, created_at desc);
create index if not exists idx_agents_org on public.agents(organization_id);
create index if not exists idx_workflows_org_status_created on public.workflows(organization_id, status, created_at desc);
create index if not exists idx_workflows_project on public.workflows(project_id);
create index if not exists idx_workflow_tasks_workflow on public.workflow_tasks(workflow_id, created_at asc);
create index if not exists idx_workflow_tasks_org_status on public.workflow_tasks(organization_id, status);
create index if not exists idx_task_deps_workflow on public.workflow_task_dependencies(workflow_id);
create index if not exists idx_conversations_org on public.conversations(organization_id, created_at desc);
create index if not exists idx_messages_conversation on public.messages(conversation_id, created_at asc);
create index if not exists idx_knowledge_items_org_status on public.knowledge_items(organization_id, status, created_at desc);
create index if not exists idx_knowledge_items_hash on public.knowledge_items(organization_id, content_hash);
create index if not exists idx_knowledge_chunks_org on public.knowledge_chunks(organization_id, knowledge_item_id);
create index if not exists idx_knowledge_chunks_tsv on public.knowledge_chunks using gin(search_tsv);
create index if not exists idx_knowledge_chunks_embedding on public.knowledge_chunks using hnsw (embedding vector_cosine_ops);
create index if not exists idx_deliverables_org_created on public.deliverables(organization_id, created_at desc);
create index if not exists idx_deliverables_workflow on public.deliverables(workflow_id);
create index if not exists idx_approvals_org_status on public.approvals(organization_id, status, created_at desc);
create index if not exists idx_activity_logs_org_created on public.activity_logs(organization_id, created_at desc);
create index if not exists idx_activity_logs_workflow on public.activity_logs(workflow_id, created_at asc);

-- pgvector Semantic Search RPC
create or replace function public.match_knowledge_chunks(
  p_organization_id uuid,
  p_query_embedding vector(768),
  p_project_id uuid default null,
  p_match_count int default 6,
  p_similarity_threshold float default 0.35
)
returns table (
  chunk_id uuid,
  knowledge_item_id uuid,
  title text,
  item_type text,
  trust_status text,
  content text,
  similarity float
)
language sql
stable
security invoker
as $$
  select
    kc.id as chunk_id,
    kc.knowledge_item_id,
    ki.title,
    ki.item_type,
    ki.status as trust_status,
    kc.content,
    1 - (kc.embedding <=> p_query_embedding) as similarity
  from public.knowledge_chunks kc
  join public.knowledge_items ki on ki.id = kc.knowledge_item_id
  where kc.organization_id = p_organization_id
    and ki.status <> 'archived'
    and kc.embedding is not null
    and (p_project_id is null or ki.project_id is null or ki.project_id = p_project_id)
    and (1 - (kc.embedding <=> p_query_embedding)) >= p_similarity_threshold
  order by kc.embedding <=> p_query_embedding
  limit greatest(1, least(p_match_count, 20));
$$;

-- RLS Membership Helpers & Workspace Bootstrap RPC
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

-- Enable RLS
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

-- Drop & Recreate Policies Idempotently
drop policy if exists "org_select_member" on public.organizations;
create policy "org_select_member" on public.organizations
  for select to authenticated
  using (public.is_org_member(id) or created_by = auth.uid());

drop policy if exists "org_insert_authenticated" on public.organizations;
create policy "org_insert_authenticated" on public.organizations
  for insert to authenticated
  with check (created_by = auth.uid());

drop policy if exists "org_update_admin" on public.organizations;
create policy "org_update_admin" on public.organizations
  for update to authenticated
  using (public.has_org_admin_role(id))
  with check (public.has_org_admin_role(id));

drop policy if exists "org_delete_owner" on public.organizations;
create policy "org_delete_owner" on public.organizations
  for delete to authenticated
  using (created_by = auth.uid());

drop policy if exists "org_members_select" on public.organization_members;
create policy "org_members_select" on public.organization_members
  for select to authenticated
  using (public.is_org_member(organization_id));

drop policy if exists "org_members_insert_admin" on public.organization_members;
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

drop policy if exists "org_members_update_admin" on public.organization_members;
create policy "org_members_update_admin" on public.organization_members
  for update to authenticated
  using (public.has_org_admin_role(organization_id))
  with check (public.has_org_admin_role(organization_id));

drop policy if exists "org_members_delete_admin" on public.organization_members;
create policy "org_members_delete_admin" on public.organization_members
  for delete to authenticated
  using (public.has_org_admin_role(organization_id) or user_id = auth.uid());

drop policy if exists "company_profiles_all_member" on public.company_profiles;
create policy "company_profiles_all_member" on public.company_profiles
  for all to authenticated
  using (public.is_org_member(organization_id))
  with check (public.is_org_member(organization_id));

drop policy if exists "projects_all_member" on public.projects;
create policy "projects_all_member" on public.projects
  for all to authenticated
  using (public.is_org_member(organization_id))
  with check (public.is_org_member(organization_id));

drop policy if exists "agents_select_member_or_template" on public.agents;
create policy "agents_select_member_or_template" on public.agents
  for select to authenticated
  using (organization_id is null or public.is_org_member(organization_id));

drop policy if exists "agents_mutate_member" on public.agents;
create policy "agents_mutate_member" on public.agents
  for all to authenticated
  using (organization_id is not null and public.is_org_member(organization_id))
  with check (organization_id is not null and public.is_org_member(organization_id));

drop policy if exists "workflows_all_member" on public.workflows;
create policy "workflows_all_member" on public.workflows
  for all to authenticated
  using (public.is_org_member(organization_id))
  with check (public.is_org_member(organization_id));

drop policy if exists "workflow_tasks_all_member" on public.workflow_tasks;
create policy "workflow_tasks_all_member" on public.workflow_tasks
  for all to authenticated
  using (public.is_org_member(organization_id))
  with check (public.is_org_member(organization_id));

drop policy if exists "workflow_task_deps_all_member" on public.workflow_task_dependencies;
create policy "workflow_task_deps_all_member" on public.workflow_task_dependencies
  for all to authenticated
  using (public.is_org_member(organization_id))
  with check (public.is_org_member(organization_id));

drop policy if exists "conversations_all_member" on public.conversations;
create policy "conversations_all_member" on public.conversations
  for all to authenticated
  using (public.is_org_member(organization_id))
  with check (public.is_org_member(organization_id));

drop policy if exists "messages_all_member" on public.messages;
create policy "messages_all_member" on public.messages
  for all to authenticated
  using (public.is_org_member(organization_id))
  with check (public.is_org_member(organization_id));

drop policy if exists "knowledge_items_all_member" on public.knowledge_items;
create policy "knowledge_items_all_member" on public.knowledge_items
  for all to authenticated
  using (public.is_org_member(organization_id))
  with check (public.is_org_member(organization_id));

drop policy if exists "knowledge_chunks_all_member" on public.knowledge_chunks;
create policy "knowledge_chunks_all_member" on public.knowledge_chunks
  for all to authenticated
  using (public.is_org_member(organization_id))
  with check (public.is_org_member(organization_id));

drop policy if exists "deliverables_all_member" on public.deliverables;
create policy "deliverables_all_member" on public.deliverables
  for all to authenticated
  using (public.is_org_member(organization_id))
  with check (public.is_org_member(organization_id));

drop policy if exists "approvals_all_member" on public.approvals;
create policy "approvals_all_member" on public.approvals
  for all to authenticated
  using (public.is_org_member(organization_id))
  with check (public.is_org_member(organization_id));

drop policy if exists "activity_logs_all_member" on public.activity_logs;
create policy "activity_logs_all_member" on public.activity_logs
  for all to authenticated
  using (public.is_org_member(organization_id))
  with check (public.is_org_member(organization_id));

-- Storage Bucket & Policies
insert into storage.buckets (id, name, public, file_size_limit)
values ('company-files', 'company-files', false, 10485760)
on conflict (id) do nothing;

drop policy if exists "company_files_select_member" on storage.objects;
create policy "company_files_select_member" on storage.objects
  for select to authenticated
  using (
    bucket_id = 'company-files'
    and (storage.foldername(name))[1] is not null
    and public.is_org_member(((storage.foldername(name))[1])::uuid)
  );

drop policy if exists "company_files_insert_member" on storage.objects;
create policy "company_files_insert_member" on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'company-files'
    and (storage.foldername(name))[1] is not null
    and public.is_org_member(((storage.foldername(name))[1])::uuid)
  );

drop policy if exists "company_files_delete_member" on storage.objects;
create policy "company_files_delete_member" on storage.objects
  for delete to authenticated
  using (
    bucket_id = 'company-files'
    and (storage.foldername(name))[1] is not null
    and public.is_org_member(((storage.foldername(name))[1])::uuid)
  );

-- Realtime Publication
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
