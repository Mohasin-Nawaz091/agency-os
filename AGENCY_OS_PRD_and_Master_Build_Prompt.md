# AGENCY OS — Product Requirements Document & Master Build Prompt

**Document type:** Hackathon MVP PRD + implementation instructions  
**Product:** AGENCY OS — AI Workforce & Company Brain  
**Target:** Responsive web application, deployable to Vercel  
**Primary backend:** Supabase  
**Status:** Build-ready specification  
**Priority:** Working end-to-end product, reliability, cost control, clean UI

---

# PART A — PRODUCT REQUIREMENTS DOCUMENT

## 1. Product vision

AGENCY OS is a web-based operating system for startups and digital agencies. It combines a persistent company knowledge base with specialized AI agents that can collaborate on real business work.

A founder gives the system an objective. A coordinator agent turns it into a plan, delegates suitable tasks to specialist agents, gathers their outputs, and produces useful deliverables such as research reports, strategies, PRDs, SRS documents, marketing calendars, social posts, and project tasks.

The product should reduce repetitive coordination, context-sharing, documentation, research, and content-production work. It must not claim to replace all employees or perform external actions without authorization.

### Core product promise

**One workspace. One shared company brain. A coordinated AI workforce.**

## 2. Target users

- Startup founders and solo founders.
- Small and medium-sized digital agencies.
- Software development agencies.
- Marketing and creative agencies.
- Small business operators.

## 3. Core user journey

1. User signs up and creates an organization/workspace.
2. User adds company profile, goals, brand voice, services, target market, and preferences.
3. User adds knowledge through text, URLs (only if URL ingestion is implemented safely), and uploaded files.
4. User enters a business objective in the command center.
5. Coordinator creates a task plan and chooses relevant specialist agents.
6. Specialist agents execute using relevant company context.
7. The UI displays actual task states and useful progress, not fake animations.
8. Results are saved as deliverables and linked to the originating workflow.
9. User can review, edit, approve, reject, copy, and export outputs.
10. Key decisions and approved facts can be saved to Company Memory.
11. On a later visit or a new conversation, the system retrieves relevant memory without re-reading every file.

## 4. MVP scope — build these first

### 4.1 Authentication and workspace

- Sign up, sign in, sign out.
- Create or join an organization.
- Workspace switcher if a user belongs to multiple organizations.
- User profile and organization settings.
- Enforce organization-level data separation with Supabase Row Level Security (RLS).

### 4.2 Founder command center

- Clean dashboard with a single command composer.
- Recent workflows, tasks, deliverables, and pending approvals.
- Agent availability/configuration indicators.
- Real task progress and error states.
- Resume interrupted workflows.

### 4.3 Company Brain

- Company profile and editable business context.
- Knowledge file upload and metadata.
- Text notes and decision records.
- Search knowledge by keyword and, when implemented, semantic similarity.
- Each memory/knowledge item records source, organization, creation time, and status.
- Display the sources used in AI answers.
- Allow user to edit, archive, or delete memory items.
- Do not treat every AI-generated statement as verified company truth.
- Distinguish user-approved facts, imported source material, and AI-generated suggestions.

### 4.4 AI workforce

Implement a coordinator plus three specialist agents for the MVP:

**Coordinator / Chief of Staff**
- Understands the user objective.
- Creates a concise task plan.
- Selects relevant specialists.
- Passes each specialist only the context it needs.
- Tracks dependencies and combines results.
- Reports partial completion and failures accurately.

**Research Agent**
- Produces market/customer/competitor research from provided context and any explicitly integrated search tool.
- Must not invent sources, statistics, or claim live web research if no search integration exists.
- Clearly labels assumptions and unknowns.

**Product Agent**
- Produces project brief, PRD, functional requirements, non-functional requirements, user stories, acceptance criteria, and development tasks.

**Marketing Agent**
- Produces positioning, messaging, campaign strategy, content calendar, social post drafts, and calls to action.
- Uses the organization's brand voice and target audience.

Each agent must have:
- Role/system instructions.
- Input schema.
- Output schema.
- Allowed knowledge scope.
- Provider/model configuration.
- Execution status and error details.
- Token/cost usage metadata when available.

### 4.5 Workflow execution

- Persist workflow before starting model calls.
- Persist each task and its status.
- Use statuses: `queued`, `running`, `waiting_approval`, `completed`, `failed`, `cancelled`.
- Show actual status transitions in the UI.
- Execute independent tasks in parallel where safe.
- Respect dependencies between tasks.
- Save each agent result immediately after completion.
- Support retry of a failed task without rerunning completed tasks.
- Support resume after page refresh, browser close, server restart, or provider quota failure.
- Use idempotency keys to avoid duplicate task execution.
- Do not start duplicate workflows from repeated button clicks.
- Use bounded retries with exponential backoff for transient errors.
- Do not endlessly retry invalid credentials, exhausted quota, or malformed requests.

### 4.6 Deliverables

Store and display structured outputs:
- Research report.
- Business strategy.
- Project brief.
- PRD.
- SRS.
- User stories and development tasks.
- Marketing strategy.
- Social media posts.
- Content calendar.
- Meeting/decision summaries.

For the MVP, deliverables may be rendered as clean editable Markdown with copy and download/export actions. Keep source content in the database. Do not require a complex document editor in the first build.

### 4.7 Approval center

- AI-generated external actions must be drafts by default.
- User can approve, reject, or edit a proposed action.
- For MVP, do not publish social posts, send emails, spend money, modify production data, or deploy code automatically.
- Show who approved an action and when.

## 5. UI and UX requirements

### Visual direction

Build a clean, minimalistic, premium light interface:
- White or very light neutral background.
- Near-black text.
- Subtle grey borders and muted secondary text.
- One restrained accent color (blue or indigo).
- Minimal shadows.
- Consistent spacing and typography.
- Avoid excessive gradients, glassmorphism, glowing effects, oversized cards, and decorative clutter.
- Use clear hierarchy and strong empty states.
- Use accessible contrast and visible focus states.

### Responsive behavior

The app is web-based and must work on:
- Desktop: full sidebar and multi-column workspace.
- Tablet: collapsible navigation and reduced columns.
- Mobile: drawer navigation, stacked cards, readable forms, usable command composer, and no horizontal overflow.

### Required pages

1. `/login` and `/signup`
2. `/app` — command center/dashboard
3. `/app/agents` — agent list and configuration
4. `/app/workflows` — workflow history and execution details
5. `/app/knowledge` — Company Brain, files, notes, memory
6. `/app/projects` — projects and project context
7. `/app/deliverables` — generated outputs
8. `/app/approvals` — pending approvals
9. `/app/settings` — workspace, provider, and preferences

### UX details

- Loading, empty, success, and error states for every major action.
- Toasts for action feedback.
- Confirmation for destructive actions.
- Do not show fake online statuses or fake progress.
- Keep navigation consistent.
- Ensure forms have validation and helpful errors.
- Provide a clear "resume workflow" path for interrupted work.
- Use accessible semantic controls and keyboard navigation.

## 6. Supabase requirements — use at least five meaningful features

Use at least these seven where appropriate:

1. **Supabase Auth:** user identity and sessions.
2. **PostgreSQL Database:** organizations, projects, workflows, tasks, messages, memories, deliverables.
3. **Row Level Security (RLS):** organization-level isolation and role-based access.
4. **Supabase Storage:** uploaded company files and generated assets.
5. **Supabase Realtime:** workflow/task status updates and activity feed.
6. **pgvector:** semantic retrieval over indexed knowledge chunks (only after a reliable ingestion pipeline is implemented).
7. **Edge Functions:** optional secure server-side integrations or lightweight background operations. Do not use Edge Functions for long-running agent tasks that exceed execution limits.

Do not add Supabase features merely to increase the count. Each feature must have a working user-facing purpose.

## 7. Suggested database model

Use UUID primary keys, `created_at`, `updated_at`, foreign keys, indexes, and organization ownership where applicable.

### `organizations`
- `id`
- `name`
- `slug`
- `created_by`
- `created_at`

### `organization_members`
- `id`
- `organization_id`
- `user_id`
- `role` (`owner`, `admin`, `member`)
- `created_at`

### `company_profiles`
- `id`
- `organization_id`
- `description`
- `industry`
- `services`
- `target_audience`
- `brand_voice`
- `goals`
- `updated_at`

### `projects`
- `id`
- `organization_id`
- `name`
- `description`
- `status`
- `created_by`
- `created_at`

### `agents`
- `id`
- `organization_id` (nullable only for system templates)
- `name`
- `role`
- `instructions`
- `provider`
- `model`
- `is_enabled`
- `created_at`

### `workflows`
- `id`
- `organization_id`
- `project_id`
- `created_by`
- `title`
- `user_request`
- `status`
- `plan_json`
- `summary`
- `idempotency_key`
- `started_at`
- `completed_at`
- `created_at`

### `workflow_tasks`
- `id`
- `workflow_id`
- `organization_id`
- `agent_id`
- `title`
- `description`
- `input_json`
- `output_json`
- `status`
- `depends_on` (use a normalized dependency table if multiple dependencies are required)
- `attempt_count`
- `provider`
- `model`
- `error_code`
- `error_message`
- `started_at`
- `completed_at`
- `created_at`

### `conversations`
- `id`
- `organization_id`
- `project_id`
- `created_by`
- `title`
- `created_at`

### `messages`
- `id`
- `conversation_id`
- `organization_id`
- `role`
- `agent_id`
- `content`
- `metadata_json`
- `created_at`

### `knowledge_items`
- `id`
- `organization_id`
- `project_id`
- `title`
- `item_type` (`note`, `file`, `decision`, `url`, `meeting`)
- `source_name`
- `storage_path`
- `content_text`
- `status`
- `created_by`
- `created_at`
- `updated_at`

### `knowledge_chunks`
- `id`
- `knowledge_item_id`
- `organization_id`
- `chunk_index`
- `content`
- `embedding`
- `metadata_json`
- `created_at`

### `deliverables`
- `id`
- `organization_id`
- `project_id`
- `workflow_id`
- `task_id`
- `title`
- `deliverable_type`
- `content_markdown`
- `status`
- `created_at`
- `updated_at`

### `approvals`
- `id`
- `organization_id`
- `workflow_id`
- `task_id`
- `action_type`
- `action_payload`
- `status`
- `reviewed_by`
- `reviewed_at`
- `created_at`

### `activity_logs`
- `id`
- `organization_id`
- `workflow_id`
- `task_id`
- `event_type`
- `message`
- `metadata_json`
- `created_at`

### `provider_settings`
Store provider configuration safely. Prefer server-side environment secrets for the hackathon. If per-user keys are supported later, encrypt them server-side and never return plaintext secrets to the browser. Never store API keys in ordinary readable database columns.

## 8. AI provider strategy, credit efficiency, and fallback

### Provider abstraction

Implement one provider interface, for example:

- `generateStructuredOutput()`
- `generateText()`
- `getProviderHealth()`

Create adapters for whichever providers are actually configured, such as Gemini and OpenAI. Add Anthropic only if time and credentials permit.

Do not hard-code the application to one vendor.

### Automatic fallback

- User configures primary and secondary providers using server-side environment variables.
- On quota-exhausted, rate-limited, unavailable, or transient provider errors, classify the error.
- Try the next configured provider when the error is eligible for fallback.
- Do not fallback on invalid user input or schema errors without first correcting the request.
- Record provider, model, attempt, error category, and usage metadata.
- If all providers fail, save the task as `failed` or `waiting_retry`, preserve completed outputs, and show a clear resume action.
- Do not claim a provider can be used unless its API key and access have been verified.
- Do not assume a ChatGPT subscription includes OpenAI API credits.

### Minimize AI/API credit consumption

Implement these rules:

1. Never send the entire repository or all company files to a model for every request.
2. Never send the full conversation history indefinitely.
3. Use a compact organization profile and project summary.
4. Retrieve only relevant knowledge chunks for the current task.
5. Use metadata and keyword filters before vector search.
6. Cache stable outputs such as company profile summaries and extracted document text.
7. Avoid re-embedding files if their content hash has not changed.
8. Use smaller/cheaper models for classification, routing, and simple summaries when suitable.
9. Use stronger models only for complex deliverables.
10. Set a maximum output token budget per task.
11. Use structured JSON outputs where possible to reduce unnecessary prose.
12. Do not ask multiple agents to repeat the same research.
13. Pass concise task-specific results between agents rather than all raw context.
14. Save successful outputs immediately.
15. Retry only failed tasks, never the entire workflow by default.
16. Show approximate usage/cost if the provider exposes usage data; do not invent exact costs.
17. Add per-workflow and per-task usage metadata.
18. Give users a way to choose economical versus quality-oriented execution.

### Efficient memory retrieval

- Store extracted text once.
- Split into sensible chunks once.
- Store content hashes and extraction status.
- Embed only changed/new chunks.
- Retrieve top relevant chunks with organization/project filters.
- Include source titles and chunk references in the model context.
- Maintain a compact rolling conversation summary.
- Update the summary only when useful, rather than summarizing after every message.
- Keep user-approved decisions distinct from unverified AI suggestions.

## 9. Reliability and performance

- Validate all inputs with a schema validator such as Zod.
- Use server-only modules for API keys.
- Use timeouts and bounded retries.
- Use idempotent workflow/task creation.
- Save state before and after each agent execution.
- Make workflows resumable.
- Avoid unnecessary client-side polling; use Supabase Realtime where suitable.
- Paginate workflow history, messages, activity logs, and deliverables.
- Add database indexes for organization IDs, foreign keys, statuses, and timestamps.
- Avoid N+1 queries.
- Avoid loading all messages or all files into the initial page.
- Use dynamic imports for heavy UI modules where appropriate.
- Keep server components as the default and client components only where interaction requires them.
- Provide clear error boundaries.
- Test mobile layouts and slow-network states.

## 10. Vercel deployment

- Ensure the application builds with `npm run build`.
- Add all required environment variables in Vercel project settings.
- Include `.env.example` with variable names only and placeholder values.
- Never commit `.env`, API keys, service-role keys, or secrets.
- Configure Supabase Auth redirect URLs for the deployed Vercel domain.
- Configure allowed origins/CORS only where needed.
- Use server-side API routes for AI requests.
- Do not rely on long-running serverless functions for long workflows. For this MVP, keep agent steps bounded and persist state after each step. A future production version should use a durable background worker/queue.
- Verify preview deployment and production deployment.
- Document deployment steps and required environment variables.

Suggested environment variable names:
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY` (or the current publishable key used by the installed Supabase SDK)
- `SUPABASE_SERVICE_ROLE_KEY` (server only; use only when truly required)
- `GEMINI_API_KEY`
- `OPENAI_API_KEY`
- `ANTHROPIC_API_KEY` (optional)

Use the current Supabase SDK conventions and verify environment variable names against the installed package/version.

## 11. Testing and definition of done

The MVP is not complete until:

- A user can sign in.
- A workspace can be created.
- Company profile/context can be saved.
- A user can submit a business objective.
- The coordinator creates persisted tasks.
- At least three specialist agent roles make real model calls (or a configured provider is used with distinct agent prompts).
- Each task result is persisted.
- The workflow UI displays real status updates.
- A completed workflow can be opened after refresh.
- A failed task can be retried without rerunning successful tasks.
- Provider fallback works when a configured provider is deliberately made unavailable or returns an eligible quota/rate-limit error.
- Knowledge context is retrieved selectively rather than sending all files every time.
- RLS prevents cross-organization data access.
- Mobile layout is usable.
- `npm run lint` (if configured) and `npm run build` pass.
- Vercel deployment is successful.

## 12. Git and commit-history requirements

The GitHub repository should show a clear, honest development history.

Aim for approximately 20–30 meaningful commits if the time and actual work support that number. Do not create empty commits, split one trivial change artificially, rewrite timestamps, or make commits that claim work that was not done.

Suggested commit sequence:

1. `chore: initialize Next.js application`
2. `chore: configure TypeScript and Tailwind`
3. `feat: add application shell and navigation`
4. `feat: build responsive dashboard layout`
5. `feat: add Supabase client configuration`
6. `feat: add authentication pages`
7. `feat: add organization workspace model`
8. `feat: add company profile editor`
9. `feat: add database schema and indexes`
10. `security: add organization RLS policies`
11. `feat: add knowledge library interface`
12. `feat: add secure file upload`
13. `feat: add AI provider abstraction`
14. `feat: add coordinator agent`
15. `feat: add research specialist`
16. `feat: add product specialist`
17. `feat: add marketing specialist`
18. `feat: add workflow task persistence`
19. `feat: add workflow execution status UI`
20. `feat: add deliverables workspace`
21. `feat: add approval center`
22. `feat: add provider fallback`
23. `perf: add selective knowledge retrieval`
24. `feat: add realtime workflow updates`
25. `test: cover workflow and provider failure paths`
26. `fix: improve responsive mobile layout`
27. `docs: add environment and deployment guide`
28. `chore: prepare Vercel deployment`

Only create a commit when its corresponding work is implemented and verified. If time is short, make fewer meaningful commits rather than manufacturing history. Push regularly to the intended GitHub branch.

## 13. Implementation phases and time-boxing

### Phase 0 — Inspect and protect (3 minutes)
- Inspect the existing repository before changing anything.
- Identify framework, current files, package manager, existing Supabase setup, and current Git branch.
- Do not overwrite working code or configuration.
- Check whether there are uncommitted user changes.

### Phase 1 — App foundation and UI (7 minutes)
- Build responsive light-theme shell.
- Sidebar, header, dashboard, command composer.
- Use reusable components and consistent design tokens.

### Phase 2 — Supabase foundation (8 minutes)
- Configure client/server clients.
- Add schema, migrations, indexes, RLS.
- Connect workspace and company profile.
- Verify a real read/write operation.

### Phase 3 — AI provider and orchestration (15 minutes)
- Implement provider adapter.
- Implement coordinator and three specialists.
- Create persisted workflows/tasks.
- Execute bounded specialist calls.
- Save every completed result.
- Add provider fallback.

### Phase 4 — Company Brain and deliverables (10 minutes)
- Add notes and file upload.
- Add selective context retrieval.
- Save generated deliverables.
- Add source labels and approval actions.

### Phase 5 — Reliability, realtime, and responsiveness (8 minutes)
- Add realtime task updates.
- Retry/resume failed tasks.
- Verify mobile/tablet layouts.
- Test empty/error/loading states.

### Phase 6 — Verification and deployment (9 minutes)
- Run typecheck/lint/build.
- Fix blocking errors.
- Verify environment variables.
- Deploy to Vercel.
- Smoke-test deployed workflow.
- Push final changes.

If the schedule is tighter, prioritize one end-to-end workflow over optional features.

## 14. Explicit non-goals for the hackathon MVP

Do not attempt to build all of these in the first version:
- Fully autonomous company operations.
- Automatic publishing to every social network.
- Automatic sending of emails.
- Production code deployment by AI.
- Complex multi-tenant billing.
- A visual no-code workflow builder.
- Voice calling.
- A full CRM/ERP.
- Unbounded autonomous agent loops.
- A custom model-training pipeline.

Design the architecture so these can be added later, but do not let them block the working MVP.

---

# PART B — MASTER PROMPT FOR THE CODING AGENT

Paste the following prompt into Antigravity, Cursor, or your coding agent. Attach this PRD to the agent as its primary specification.

---

You are the lead engineer responsible for delivering AGENCY OS, a working hackathon MVP. Read the attached PRD completely before implementation and treat it as the source of truth.

## Your mission

Build a clean, minimal, responsive, white/light-theme web application that works end to end. It must be deployable to Vercel and use at least five meaningful Supabase features. It must contain a persistent Company Brain and a coordinated AI workforce.

Do not merely generate a plan, screenshots, static mockups, or non-functional buttons. Implement, run, verify, and commit actual working functionality.

## Operating rules

1. Inspect the existing repository before editing.
2. Preserve existing working features and user changes.
3. Do not re-read the entire repository after every task. Build a compact project map and keep it updated.
4. Read only files relevant to the current task. Use targeted search and small file ranges.
5. Maintain a `BUILD_STATE.md` file containing:
   - Current phase.
   - Completed tasks.
   - Files changed.
   - Database migrations applied.
   - Tests/build checks run.
   - Known issues.
   - Next exact action.
   - Required environment variables (names only, never values).
6. Before context compaction or switching coding agents, update `BUILD_STATE.md` and commit it with the current working milestone.
7. On a new agent/session, first read `BUILD_STATE.md`, then `git status`, recent commits, and only the files relevant to the next task. Do not restart or redo completed work.
8. Keep `PROJECT_MAP.md` with key routes, components, server modules, database schema, and important integration points. Update it when architecture changes.
9. Do not ask the user to repeat information already present in the PRD or state files.
10. If a feature cannot be completed safely, explain the limitation and finish the highest-priority working path.

## Cost and context efficiency rules

- Do not send the whole repository to an LLM.
- Do not repeatedly ask an agent to review every file.
- Use file search, symbol search, and targeted inspection.
- Keep prompts focused on one phase or task.
- Reuse existing summaries and project maps.
- Reuse extracted file text and embeddings when content hashes match.
- Retrieve only relevant Company Brain chunks.
- Keep conversation history summarized and bounded.
- Do not call an LLM for deterministic operations such as formatting, validation, database CRUD, status transitions, or simple routing rules.
- Use the least expensive suitable configured model for simple classification and routing.
- Use a stronger model only when necessary for complex deliverables.
- Set bounded input/output token budgets.
- Do not run duplicate agents or repeat successful work.
- Persist completed outputs immediately.
- Retry only failed tasks.
- Record provider/model/usage metadata when available.
- Never claim exact savings or costs without actual provider usage data.

## Provider failover rules

Create a provider abstraction so the app is not tied to one AI vendor.

- Support whichever providers have valid server-side keys configured.
- Read keys only from server environment variables.
- On a provider quota, rate-limit, unavailable, or transient failure, classify the error and try the next configured provider if appropriate.
- Do not fallback on malformed input or invalid task configuration without correcting the request.
- Preserve workflow and task IDs across provider switches.
- Save all completed task results before trying another provider.
- Do not rerun successful tasks.
- If all providers fail, persist the exact failure state and allow the user to resume later.
- Do not promise automatic credit transfer. A provider switch only works if another provider has valid credentials, model access, and available quota.
- Never expose API keys in browser bundles, logs, Git history, or error messages.

## Git commit discipline

Create frequent, meaningful commits at completed milestones. Aim for 20–30 commits only if the actual implementation supports that many distinct changes. Never create empty or fake commits. Do not manipulate timestamps or manufacture activity.

After each coherent milestone:
1. Run the relevant check.
2. Review `git diff`.
3. Update `BUILD_STATE.md`.
4. Commit with a descriptive conventional commit message.
5. Push to the intended branch if GitHub remote access is configured and the user has authorized it.

Never commit `.env` files, API keys, service-role keys, tokens, or secrets. Add `.env.example` with placeholder values only.

## Phase execution

Execute the phases in the PRD in order. At the end of each phase:
- Report what works.
- List files and migrations changed.
- Report checks run and results.
- Update `BUILD_STATE.md` and `PROJECT_MAP.md`.
- Commit the completed milestone.
- Continue immediately to the next phase unless blocked.

## Quality bar

- Premium minimalist light UI, white background, subtle borders, restrained accent color.
- Responsive desktop, tablet, and mobile.
- Real database persistence.
- Correct RLS and workspace isolation.
- Real AI provider calls.
- Real workflow/task state.
- Accurate errors and loading states.
- No fake agent execution.
- No placeholder buttons presented as working.
- No secret leakage.
- No unnecessary dependencies or architecture.
- Vercel build and deployment readiness.

## Final acceptance

Before declaring completion:
- Run typecheck, lint if configured, and production build.
- Test authentication and workspace persistence.
- Test a complete founder request through coordinator and at least three specialist agents.
- Refresh the page and confirm workflow history and deliverables remain.
- Test a failed task and retry without rerunning successful tasks.
- Test provider failover if two providers are configured.
- Verify organization RLS.
- Verify file upload and selective knowledge retrieval if implemented.
- Test responsive layouts.
- Verify Vercel deployment and production environment variables.
- Update README with setup, migrations, environment variables, and deployment steps.
- Provide the deployed URL only after successful deployment.
- Provide the final commit list and known limitations honestly.

Start now with Phase 0. Inspect the repository and continue implementation. Do not stop at planning.

---

# PART C — HANDOFF CHECKLIST FOR SWITCHING CODING AGENTS

Before switching from one AI coding agent/provider to another:

- [ ] Save all file changes.
- [ ] Update `BUILD_STATE.md`.
- [ ] Update `PROJECT_MAP.md` if needed.
- [ ] Record the exact next task and blockers.
- [ ] Run `git status`.
- [ ] Commit completed work.
- [ ] Confirm the branch and remote.
- [ ] Start the next agent with the master prompt and these state files.
- [ ] Tell it to resume from the next incomplete task, not rebuild the project.

**Provider switching is not automatic credit sharing.** It is application-level failover: the same persisted task can be sent to another configured provider, provided that provider has a valid key and available quota.

# PART D — HACKATHON DEMO SCRIPT

Use this single scenario:

> "I am launching a digital marketing agency in Pakistan targeting small businesses. Research the market, create our positioning, prepare a business strategy, and generate a seven-day LinkedIn launch campaign."

Show the judges:

1. The founder submits one command.
2. The coordinator creates a plan.
3. Research, Product/Strategy, and Marketing agents execute.
4. The activity feed shows real progress.
5. Results appear as separate deliverables.
6. The company brain saves the company context and approved decisions.
7. Ask a follow-up question and show that the system retrieves relevant saved context.
8. Refresh the page and show that the workflow and outputs persist.

**Winning message:** "We are not building another chatbot. We are building a persistent operating system where AI employees share company knowledge, coordinate work, and produce deliverables—with the founder in control."
