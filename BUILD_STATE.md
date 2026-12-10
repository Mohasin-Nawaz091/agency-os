# AGENCY OS — Build State

## Current Phase
- **Phase 0 — Inspect and Protect**: Completed
- **Phase 1 — App Foundation and UI**: Completed
- **Phase 2 — Supabase Foundation**: Completed
- **Phase 3 — AI Provider & Multi-Agent Orchestration**: Completed
- **Phase 4 — Company Brain & Deliverables**: Completed
- **Phase 5 — Reliability, Realtime & Responsiveness**: Completed
- **Phase 6 — Verification & Deployment Readiness**: In Verification

## Completed Core Features
- [x] **CEO / Chief of Staff Coordinator Agent** (`src/lib/agents/coordinator.ts`): Breaks founder business objectives into dependency-ordered specialist tasks, retrieves saved Company Memory, and synthesizes a Combined Master Executive Brief.
- [x] **Research Specialist Agent** (`src/lib/agents/research.ts`): Market, customer, and competitor reports grounded in Company Brain citations with explicit `Assumptions & Unknowns`.
- [x] **Product & Strategy Agent** (`src/lib/agents/product.ts`): Business strategy, service packaging, project briefs, PRDs, SRS, user stories, acceptance criteria, and dev tasks.
- [x] **Marketing & Growth Agent** (`src/lib/agents/marketing.ts`): Positioning, messaging pillars, content calendars, and 7-day social campaign drafts queued for Founder Approval.
- [x] **AI Provider Abstraction & Automatic Failover** (`src/lib/ai/`): Server-only Gemini (`gemini-2.5-flash` / `gemini-2.5-pro`), OpenAI (`gpt-4o-mini` / `gpt-4o`), and Anthropic adapters; HTTP error classification; automatic failover on `429` quota/rate-limit and `5xx` errors; non-fallback on `400` malformed input; one-shot Zod schema repair; API secret redaction.
- [x] **Persisted Workflow Execution & Single-Task Retry** (`src/lib/workflows/engine.ts`, `/api/workflows/*`, `/app/workflows/[id]`): Idempotent creation before LLM calls, topological wave-parallel execution, immediate deliverable & memory persistence, single failed task retry preserving completed tasks, and live Supabase Realtime updates.
- [x] **Persistent Company Brain** (`/app/knowledge`, `/api/knowledge/*`): Cached compact Company Profile summary, notes/decisions/SSRF-safe public URL ingestion, Supabase Storage `company-files` upload, SHA-256 deduplication, paragraph-aware chunking, hybrid lexical + trust-tier + `pgvector` selective retrieval.
- [x] **Deliverables Workspace & Approval Center** (`/app/deliverables/*`, `/app/approvals`): Live Markdown editor/viewer, clipboard copy, `.md` export, promote decision to Verified Company Fact, and human-in-the-loop draft approval/rejection with audit metadata.
- [x] **Agents, Projects & Settings Diagnostics** (`/app/agents`, `/app/projects`, `/app/settings`): Edit agent instructions/providers/token budgets, manage project scopes, create/switch multi-tenant organizations, probe live provider connectivity, and run simulated failover diagnostics.

## Database Migrations
- `supabase/migrations/0001_initial_schema.sql`
- `supabase/migrations/0002_rls_and_storage.sql`

## Required Environment Variables (Names Only — Never Values)
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY` (optional, server-only)
- `GEMINI_API_KEY`
- `OPENAI_API_KEY` (optional secondary failover provider)
- `ANTHROPIC_API_KEY` (optional tertiary failover provider)
- `AI_PRIMARY_PROVIDER` (optional, defaults to `gemini`)
- `AI_FALLBACK_ORDER` (optional)
- `NEXT_PUBLIC_APP_URL` (optional)

## Next Exact Action
- Run production build (`npm run build`), verify test suite, commit all remaining milestones cleanly, and push to `origin/main`.
