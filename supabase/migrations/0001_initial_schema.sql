-- ==============================================================================
-- AGENCY OS — Migration 0001: Extensions, Core Relational Schema, Indexes & RPCs
-- ==============================================================================

create extension if not exists "pgcrypto";
create extension if not exists "vector";

-- Automatic updated_at timestamp trigger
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

-- 3. Company Profiles (1:1 per organization)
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

create trigger trg_workflow_tasks_updated_at
before update on public.workflow_tasks
for each row execute function public.set_updated_at();

-- 8. Normalized Workflow Task Dependencies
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

-- 11. Knowledge Items (Company Brain)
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

create trigger trg_knowledge_items_updated_at
before update on public.knowledge_items
for each row execute function public.set_updated_at();

-- 12. Knowledge Chunks (Hybrid Full-Text + pgvector 768-dim)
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

-- ==============================================================================
-- Performance Indexes
-- ==============================================================================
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

-- ==============================================================================
-- RPC: Semantic Vector Retrieval over Company Brain Chunks (pgvector)
-- ==============================================================================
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
