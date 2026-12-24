# AGENCY OS — Project Map

## Routes (`src/app/`)
### Public Marketing Site (AXROK-inspired obsidian + electric violet + lavender-paper aesthetic)
- `/` — Flagship Home page: blueprint hero, live DAG bento grid, capability marquee, 6-step workflow rail, `#f3f2ff` AI workforce mosaic, chatbot comparison box, workflow templates & FAQs (`src/app/page.tsx`)
- `/how-it-works` — 6-stage orchestration pipeline, prompt-to-deliverables walkthrough & token-efficiency architecture (`src/app/how-it-works/page.tsx`)
- `/about` — Vision, operating principles, 4 specialist AI roles & 6 Supabase infrastructure pillars (`src/app/about/page.tsx`)
- `/pricing` — Monthly/Annual toggle, 3 plans (Solo Founder, Agency Studio, Scale), capability comparison matrix & pricing FAQs (`src/app/pricing/page.tsx`)
- `/contact` — Segmented inquiry & demo request form backed by `POST /api/contact` (`src/app/contact/page.tsx`, `src/app/api/contact/route.ts`)

### Authenticated Workspace & Auth (`src/app/`)
- `/login` & `/signup` — Supabase Auth sign-in & workspace registration (`src/app/login/page.tsx`, `src/app/signup/page.tsx`)
- `/auth/callback` — PKCE session callback (`src/app/auth/callback/route.ts`)
- `/app` — Founder Command Center (`src/app/app/page.tsx`, `src/components/dashboard/command-center-client.tsx`)
- `/app/workflows` & `/app/workflows/[id]` — Workflow history & live Realtime multi-agent execution monitor + Combined Executive Result + tabbed Deliverable reader (`src/components/workflows/workflow-detail-client.tsx`)
- `/app/knowledge` — Company Brain: cached compact Company Profile editor, notes/decisions/URLs, Supabase Storage file upload, trust-tier verification (`src/components/knowledge/knowledge-library-client.tsx`)
- `/app/deliverables` & `/app/deliverables/[id]` — Markdown viewer/editor, copy, `.md` export, and promote to Verified Company Fact (`src/components/deliverables/deliverable-editor-client.tsx`)
- `/app/approvals` — Human-in-the-loop Approval Center for external drafts (`src/components/approvals/approvals-client.tsx`)
- `/app/agents` — AI Workforce directory & role/provider/token budget editor (`src/components/agents/agents-client.tsx`)
- `/app/projects` — Project scoping (`src/components/projects/projects-client.tsx`)
- `/app/settings` — Multi-org creator, RLS status, live AI provider health probe & failover test (`src/components/settings/settings-client.tsx`)

## API Endpoints (`src/app/api/`)
- `POST /api/auth/signout` — Sign out active session
- `GET/POST /api/organizations` & `POST /api/organizations/switch` — Workspace bootstrap & active org cookie switcher
- `PUT /api/company-profile` — Upsert company profile + deterministic cached `compact_summary`
- `GET/POST /api/workflows` — Idempotent workflow persistence + CEO Coordinator planning
- `GET /api/workflows/[id]` — Full workflow state snapshot
- `POST /api/workflows/[id]/execute` — Wave-parallel topological task execution + Company Brain memory save + Combined Master Executive Brief synthesis
- `POST /api/workflows/[id]/tasks/[taskId]/retry` — Single failed task retry (preserves completed tasks)
- `POST /api/workflows/[id]/cancel` — Cancel pending tasks while preserving completed outputs
- `GET/POST /api/knowledge`, `POST /api/knowledge/upload`, `PATCH/DELETE /api/knowledge/[id]` — Company Brain CRUD, SSRF-safe public URL ingestion, Storage upload, SHA-256 deduplication & chunking
- `PATCH /api/deliverables/[id]` — Edit deliverable Markdown & approval status
- `PATCH /api/approvals/[id]` — Approve/reject queued external drafts with reviewer audit metadata
- `PATCH /api/agents/[id]` — Configure workspace agent instructions, provider, and token cap
- `POST/PATCH /api/projects` — Create and manage project contexts
- `GET/POST /api/health/providers` — Server-only provider diagnostics & simulated quota failover verification

## Core Server Modules (`src/lib/`)
- `src/lib/ai/` — `types.ts`, `adapters.ts` (Gemini, OpenAI, Anthropic), `failover.ts`
- `src/lib/agents/` — `schemas.ts`, `coordinator.ts` (CEO/Chief of Staff), `research.ts`, `product.ts`, `marketing.ts`
- `src/lib/workflows/engine.ts` — Durable workflow planner, topological wave runner, memory persistence, combined synthesis
- `src/lib/knowledge/` — `chunker.ts` (SHA-256 + paragraph-aware chunking), `retriever.ts` (hybrid lexical + trust-tier + `pgvector` retrieval)
- `src/lib/supabase/` — `client.ts`, `server.ts`, `middleware.ts`
- `src/lib/workspace.ts` — Server workspace & membership resolver

## Supabase Database & Edge (`supabase/`)
- `supabase/migrations/0001_initial_schema.sql` — 15 tables, triggers, indexes, `pgvector(768)` HNSW, `match_knowledge_chunks` RPC
- `supabase/migrations/0002_rls_and_storage.sql` — `is_org_member`, `has_org_admin_role`, `create_organization_workspace` RPC, full RLS policies, `company-files` Storage policies, Realtime publication
- `supabase/functions/health-digest/index.ts` — Lightweight RLS-enforced workspace digest Edge Function
