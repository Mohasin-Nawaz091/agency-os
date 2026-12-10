# AGENCY OS — Project Map

## Product Overview
AGENCY OS is a persistent company knowledge base ("Company Brain") and coordinated multi-agent AI workforce web application built with Next.js (App Router), TypeScript, Tailwind CSS, and Supabase.

## Planned & Active Architecture

### Routes (`src/app/`)
- `/` — Entry route (redirects authenticated users to `/app`, or presents minimalist product overview & sign-in CTA)
- `/login` — Email/password sign-in page
- `/signup` — Account & initial workspace registration page
- `/auth/callback` — Supabase Auth PKCE callback route
- `/app` — Founder Command Center (objective composer, provider health, interrupted workflows, recent deliverables, approvals, realtime activity feed)
- `/app/agents` — AI Workforce directory & configuration (Coordinator, Research, Product, Marketing)
- `/app/workflows` — Paginated workflow execution history
- `/app/workflows/[id]` — Live workflow execution DAG, task status cards, token usage, retry/resume actions
- `/app/knowledge` — Company Brain (Company Profile, Notes/Decisions/URLs, Storage file upload, source status badges, selective search)
- `/app/projects` — Project context management
- `/app/deliverables` — Structured deliverables workspace
- `/app/deliverables/[id]` — Markdown viewer/editor, copy, export, promote decision to Company Brain
- `/app/approvals` — Human-in-the-loop approval center for proposed external actions & drafts
- `/app/settings` — Organization switcher/creator, members, user profile, AI provider health & failover diagnostics

### API Routes (`src/app/api/`)
- `/api/health/providers` — Server-only provider configuration & live connectivity check
- `/api/workflows` — List & create persisted workflows with idempotency keys
- `/api/workflows/[id]/execute` — Execute/resume pending or failed workflow tasks
- `/api/workflows/[id]/tasks/[taskId]/retry` — Retry single failed task without rerunning completed tasks
- `/api/workflows/[id]/cancel` — Cancel active workflow
- `/api/knowledge` — Create/search Company Brain knowledge items & selective chunk retrieval
- `/api/knowledge/upload` — Validated file upload to Supabase Storage + text extraction + SHA-256 content hashing + chunking/embedding
- `/api/knowledge/[id]` — Update status (`approved_fact`, `imported_source`, `ai_suggestion`, `archived`), edit, or delete
- `/api/approvals/[id]` — Approve, edit, or reject queued action drafts

### Core Server Modules (`src/lib/`)
- `src/lib/supabase/` — Browser client, Server Component client, Middleware session handler, optional Admin client
- `src/lib/ai/` — Vendor-agnostic AI Provider interface (`generateText`, `generateStructuredOutput`, `generateEmbedding`, `getProviderHealth`), Gemini adapter, OpenAI adapter, Anthropic optional adapter, error classifier, and automatic provider failover runner
- `src/lib/agents/` — Coordinator / Chief of Staff, Research Agent, Product Agent, Marketing Agent prompts, Zod input/output schemas, and bounded token budgets
- `src/lib/workflows/` — Persisted workflow planner, topological dependency executor, parallel wave runner, task retry/resume manager
- `src/lib/knowledge/` — Text chunker, SHA-256 content hasher, hybrid keyword + pgvector selective context retriever

### Database & Supabase (`supabase/`)
- `supabase/migrations/0001_initial_schema.sql` — Extensions (`uuid-ossp`, `pgcrypto`, `vector`), core tables, foreign keys, triggers, indexes, hybrid retrieval RPC (`match_knowledge_chunks`)
- `supabase/migrations/0002_rls_and_storage.sql` — Organization membership helper functions, Row Level Security policies across all tables, Storage bucket & policies, Realtime publication
- `supabase/functions/health-digest/index.ts` — Lightweight Supabase Edge Function for workspace digest
