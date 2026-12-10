# AGENCY OS — AI Workforce & Persistent Company Brain

**One workspace. One shared company brain. A coordinated AI workforce.**

AGENCY OS is a full-stack Next.js + TypeScript + Tailwind CSS + Supabase operating system where a founder submits a business objective once, a **CEO / Chief of Staff Coordinator Agent** breaks it into a dependency-ordered plan, delegates bounded tasks to **Research**, **Product/Strategy**, and **Marketing** specialist agents, retrieves selective **Company Brain** context, persists every task state transition in real time, and produces both structured specialist deliverables and a **Combined Master Executive Result**.

---

## Core Architecture & Working Capabilities

1. **Coordinated AI Workforce (Real Model Calls + Automatic Failover)**
   - **CEO / Chief of Staff (`coordinator`)**: Understands the founder request, retrieves prior company memory, produces a strict DAG execution plan, and synthesizes a unified Master Executive Brief.
   - **Research Specialist (`research`)**: Market, customer, and competitor research grounded in Company Brain sources with explicit `Assumptions & Unknowns` (never fabricates live web scraping or fake citations).
   - **Product & Strategy Lead (`product`)**: Business strategies, service packages, project briefs, PRDs, SRS documents, user stories, acceptance criteria, and prioritized engineering tasks.
   - **Marketing & Growth Lead (`marketing`)**: Positioning, messaging pillars, content calendars, and multi-day social launch drafts queued for human approval.
   - **Vendor-Agnostic AI Provider Abstraction (`src/lib/ai/`)**: Server-only adapters for **Google Gemini** (`gemini-2.5-flash` / `gemini-2.5-pro` + `text-embedding-004`), **OpenAI** (`gpt-4o-mini` / `gpt-4o` + `text-embedding-3-small`), and optional **Anthropic**, with classified error handling and automatic provider failover on `429` quota/rate-limit or `5xx` availability errors (without blindly retrying `400` malformed inputs).

2. **Six Meaningful Supabase Features**
   - **Supabase Auth**: Sign up, sign in, sign out, PKCE callback, and middleware session protection (`@supabase/ssr`).
   - **PostgreSQL Relational Schema**: 15 indexed tables (`organizations`, `organization_members`, `company_profiles`, `projects`, `agents`, `workflows`, `workflow_tasks`, `workflow_task_dependencies`, `conversations`, `messages`, `knowledge_items`, `knowledge_chunks`, `deliverables`, `approvals`, `activity_logs`).
   - **Row Level Security (RLS)**: Strict organization-level tenant isolation across every table (`is_org_member`, `has_org_admin_role`) + atomic workspace bootstrap RPC (`create_organization_workspace`).
   - **Supabase Storage**: Private `company-files` bucket with org-prefixed RLS policies (`{organization_id}/{item_id}/{filename}`), text extraction, SHA-256 content hashing, and chunk indexing.
   - **Supabase Realtime**: Live zero-polling status updates on `workflows`, `workflow_tasks`, `deliverables`, `approvals`, and `activity_logs`.
   - **pgvector + Full-Text Hybrid Retrieval**: Selective Company Brain chunk retrieval (`match_knowledge_chunks` 768-dim HNSW index + lexical/trust-tier scoring) distinguishing `Verified Company Facts`, `Imported Sources`, and `AI Suggestions`.
   - *(Optional 7th)* **Supabase Edge Function**: `supabase/functions/health-digest/index.ts` for lightweight RLS-authenticated workspace summaries.

---

## Quick Local Setup (3 Steps)

### 1. Apply Supabase Migrations
Open your Supabase Project **SQL Editor** and run these two SQL files in order:
1. [`supabase/migrations/0001_initial_schema.sql`](./supabase/migrations/0001_initial_schema.sql)
2. [`supabase/migrations/0002_rls_and_storage.sql`](./supabase/migrations/0002_rls_and_storage.sql)

*(Tip: In Supabase Dashboard → Authentication → Providers → Email, disable "Confirm email" if you want instant zero-inbox hackathon sign-ups.)*

### 2. Configure `.env.local`
Copy `.env.example` to `.env.local` and fill in your credentials:

```bash
NEXT_PUBLIC_APP_URL=http://localhost:3000
NEXT_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key
GEMINI_API_KEY=your-gemini-api-key
# Optional secondary provider for automatic failover:
OPENAI_API_KEY=your-openai-api-key
AI_PRIMARY_PROVIDER=gemini
```

### 3. Run & Verify
```bash
npm install
npm run dev
```
Open `http://localhost:3000`, create your organization account at `/signup`, optionally fill in your Company Profile at `/app/knowledge`, and run the acceptance objective in `/app`:

> *"Help me launch a digital marketing agency in Pakistan targeting small businesses. Research the market, define our positioning, create our service packages and prepare a 7-day LinkedIn marketing campaign."*

---

## Quality & Build Verification Commands

```bash
npm run typecheck   # TypeScript strict check
npm test            # Vitest failover, DAG & selective retrieval suite
npm run lint        # Next.js ESLint check
npm run build       # Production Next.js build
```

---

## Deploying to Vercel

1. Import the GitHub repository into **Vercel**.
2. Add the environment variables in **Vercel Project Settings → Environment Variables**:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `GEMINI_API_KEY`
   - `OPENAI_API_KEY` *(optional, enables automatic provider failover)*
   - `NEXT_PUBLIC_APP_URL` *(set to your deployed `https://your-app.vercel.app` domain)*
3. In **Supabase Dashboard → Authentication → URL Configuration**, add `https://your-app.vercel.app/auth/callback` to **Redirect URLs**.
4. Deploy (`vercel.json` pre-configures 60-second function bounds for workflow execution routes).
