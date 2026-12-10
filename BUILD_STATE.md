# AGENCY OS — Build State

## Current Phase
- **Phase 0 — Inspect and Protect**: Completed
- **Phase 1 — App Foundation and UI**: Completed
- **Phase 2 — Supabase Foundation**: Completed
- **Active Next Phase**: Phase 3 — AI Provider Abstraction, Automatic Failover & Multi-Agent Orchestration

## Completed Tasks
- [x] Phase 0: Inspected repository, git status, remote, runtime, and PRD specification.
- [x] Phase 1: Initialized Next.js 15, TypeScript (`strict`), Tailwind CSS minimalist light design tokens, reusable UI primitives (`StatusBadge`, `ToastProvider`, `ConfirmDialog`, `MarkdownView`, `EmptyState`), responsive `AppShell` (desktop sidebar, tablet collapse, mobile drawer), and Founder Command Center client layout.
- [x] Phase 2: Created PostgreSQL migrations (`0001_initial_schema.sql`, `0002_rls_and_storage.sql`) with 15 tables, indexes, pgvector 768-dim HNSW index, full-text GIN index, `match_knowledge_chunks` RPC, `create_organization_workspace` atomic bootstrap RPC, strict organization RLS policies, `company-files` Storage bucket RLS, Realtime publication, and `health-digest` Edge Function.
- [x] Phase 2: Implemented `@supabase/ssr` browser/server/middleware clients, `/login`, `/signup`, `/auth/callback`, `/api/auth/signout`, workspace switcher (`/api/organizations`, `/api/organizations/switch`), and Company Profile editor with deterministic cached `compact_summary`.

## Files Changed (Phase 2)
- `supabase/migrations/0001_initial_schema.sql`
- `supabase/migrations/0002_rls_and_storage.sql`
- `supabase/functions/health-digest/index.ts`
- `src/lib/supabase/client.ts`
- `src/lib/supabase/server.ts`
- `src/lib/supabase/middleware.ts`
- `src/middleware.ts`
- `src/app/login/page.tsx`
- `src/app/signup/page.tsx`
- `src/app/auth/callback/route.ts`
- `src/app/api/auth/signout/route.ts`
- `src/lib/workspace.ts`
- `src/app/api/organizations/route.ts`
- `src/app/api/organizations/switch/route.ts`
- `src/components/workspace/workspace-onboarding.tsx`
- `src/app/app/layout.tsx`
- `src/app/app/page.tsx`
- `src/lib/company-profile.ts`
- `src/app/api/company-profile/route.ts`
- `src/components/knowledge/company-profile-editor.tsx`

## Database Migrations Created
- `supabase/migrations/0001_initial_schema.sql` (apply in Supabase SQL Editor or `supabase db push`)
- `supabase/migrations/0002_rls_and_storage.sql` (apply in Supabase SQL Editor or `supabase db push`)

## Tests / Build Checks Run
- `npm run typecheck` (`tsc --noEmit`): Passed (exit code 0)

## Known Issues / Missing Credentials
- Live Supabase URL/Anon key and AI provider keys (`GEMINI_API_KEY` / `OPENAI_API_KEY`) must be set in `.env.local` / Vercel project settings to connect to a live Supabase database and run live model calls.

## Required Environment Variables (Names Only)
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY` (optional, server-only)
- `GEMINI_API_KEY`
- `OPENAI_API_KEY`
- `ANTHROPIC_API_KEY` (optional)
- `AI_PRIMARY_PROVIDER` (optional)
- `AI_FALLBACK_ORDER` (optional)
- `NEXT_PUBLIC_APP_URL` (optional)

## Next Exact Action
- Implement Phase 3: AI provider abstraction (`generateText`, `generateStructuredOutput`, `generateEmbedding`, `getProviderHealth`), Gemini & OpenAI (& optional Anthropic) server-only adapters, error classification & automatic provider failover, Coordinator + Research + Product + Marketing agent specifications, and persisted workflow/task orchestration engine.
