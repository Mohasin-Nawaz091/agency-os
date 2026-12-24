import React from 'react';
import Link from 'next/link';
import { ArrowRight, CheckCircle2, Sparkles, XCircle } from 'lucide-react';
import { MarketingShell } from '@/components/marketing/marketing-shell';
import { FAQAccordion, type FAQEntry } from '@/components/marketing/faq-accordion';
import {
  BoxedWord,
  PosterGraphic,
  RingButton,
  RoundArrow,
  SectionHead,
  type PosterVariant,
} from '@/components/marketing/primitives';

const MARQUEE_ITEMS = [
  'Persistent Company Brain',
  'CEO Task Orchestration',
  'Market & Competitor Research',
  'PRDs & System Specs',
  '7-Day Launch Campaigns',
  'Gemini ↔ OpenAI Failover',
  'Founder Approval Center',
  'Supabase RLS Isolation',
];

const HOW_IT_WORKS_STEPS: Array<{
  step: string;
  tag: string;
  title: string;
  description: string;
  variant: PosterVariant;
  dark?: boolean;
  href: string;
}> = [
  {
    step: '01',
    tag: 'Command',
    title: 'Submit One Business Objective',
    description:
      'Enter a high-level goal once in the Founder Command Center—choose Economical or Quality execution mode.',
    variant: 'orchestrator',
    href: '/how-it-works',
  },
  {
    step: '02',
    tag: 'Retrieve',
    title: 'Selective Company Brain Recall',
    description:
      'Hybrid lexical + pgvector search pulls only verified facts, uploaded files, and prior decisions—never dumping everything.',
    variant: 'brain',
    dark: true,
    href: '/how-it-works',
  },
  {
    step: '03',
    tag: 'Plan',
    title: 'CEO Agent Builds a Task DAG',
    description:
      'Your Chief of Staff persists the workflow first, maps dependencies, and assigns bounded tasks across specialists.',
    variant: 'research',
    href: '/how-it-works',
  },
  {
    step: '04',
    tag: 'Execute',
    title: 'Specialists Run in Parallel Waves',
    description:
      'Research, Product, and Marketing agents execute with live Supabase Realtime status updates and automatic provider failover.',
    variant: 'product',
    dark: true,
    href: '/how-it-works',
  },
  {
    step: '05',
    tag: 'Synthesize',
    title: 'Master Brief & Deliverables Saved',
    description:
      'Every report, PRD, strategy, and content calendar is persisted in Markdown alongside a unified CEO Executive Brief.',
    variant: 'marketing',
    href: '/how-it-works',
  },
  {
    step: '06',
    tag: 'Control',
    title: 'Human Approval & Memory Loop',
    description:
      'External social posts remain safe drafts until you approve them, and key takeaways promote directly into Verified Memory.',
    variant: 'approval',
    dark: true,
    href: '/how-it-works',
  },
];

const COMPARISON_OURS = [
  'Persistent Company Brain remembers brand voice, pricing & verified facts',
  'CEO Coordinator delegates dependency-ordered tasks across 3 specialists',
  'Every task state is persisted before & after execution with single-task retry',
  'Automatic server-side failover between Gemini and OpenAI on quota limits',
  'External campaigns queue in Founder Approval Center—zero auto-publishing',
  'Strict multi-tenant workspace isolation enforced by Supabase RLS',
];

const COMPARISON_OTHERS = [
  'Re-pasting company background and brand rules into every new chat thread',
  'One monolithic prompt trying to do research, PRD, and copy all at once',
  'Browser refresh or rate-limit wipes out progress with no task recovery',
  'Hard-locked to a single AI vendor when API quota runs out mid-launch',
  'Unverified AI claims mixed indistinguishably with real company truth',
  'Deliverables scattered across disconnected tabs and lost chat histories',
];

const SCENARIO_TEMPLATES = [
  {
    role: 'Digital Agency Launch',
    city: 'Growth & Positioning Pack',
    badge: 'Template 01',
    prompt:
      'Research underserved SME niches, craft differentiated agency positioning, define 3 retainer service packages, and draft a 7-day LinkedIn launch campaign.',
  },
  {
    role: 'Software Studio Sprint',
    city: 'PRD & Engineering Spec',
    badge: 'Template 02',
    prompt:
      'Analyze competitor client portals, write a complete PRD with functional requirements, user stories, and Given/When/Then acceptance criteria, plus client announcement copy.',
  },
  {
    role: 'B2B SaaS GTM',
    city: 'Market Entry & Calendar',
    badge: 'Template 03',
    prompt:
      'Map mid-market buyer pain points, design a 30-60-90 day go-to-market strategy, and produce a two-week multi-channel founder content calendar.',
  },
  {
    role: 'Client Discovery to Proposal',
    city: 'Brief & Architecture',
    badge: 'Template 04',
    prompt:
      'Ingest uploaded discovery notes from Company Brain, identify scope assumptions and unknowns, and generate an executive project brief and SRS.',
  },
];

const HOME_FAQS: FAQEntry[] = [
  {
    question: 'What exactly is AGENCY OS, and how is it different from a chatbot?',
    answer:
      'AGENCY OS is a persistent operating system for startups and digital agencies. Instead of chatting back and forth in ephemeral threads, you maintain one verified Company Brain and submit high-level objectives. A CEO Coordinator builds a persisted task plan, runs Research, Product, and Marketing specialists in dependency order, saves structured Markdown deliverables, and synthesizes one combined executive result.',
  },
  {
    question: 'How does the Company Brain prevent hallucinations and wasted AI tokens?',
    answer:
      'Every memory item in AGENCY OS is tagged by verification tier: Verified Company Fact, Imported Source Material, or Unverified AI Suggestion. Files and notes are SHA-256 hashed, split into ~900-character chunks once, and retrieved selectively per task using hybrid keyword + pgvector similarity search—so agents never re-read your entire library on every call.',
  },
  {
    question: 'What happens if an AI provider hits a rate limit or runs out of quota?',
    answer:
      'AGENCY OS uses a vendor-agnostic server-side AI abstraction supporting Google Gemini, OpenAI, and optional Anthropic. If your primary provider returns an eligible 429 quota/rate-limit or 5xx availability error, the engine automatically fails over to the next configured provider while preserving all completed tasks. If all providers fail, you can retry just the single failed task later.',
  },
  {
    question: 'Does AGENCY OS ever publish social posts or send emails without permission?',
    answer:
      'Never. All external-facing outputs—such as social media campaigns, launch announcements, and content calendars—are created strictly as drafts queued in the Founder Approval Center. You can inspect, edit, approve, or reject every draft with a full reviewer audit log.',
  },
  {
    question: 'How is organization data isolated across teams and workspaces?',
    answer:
      'Every organization workspace is isolated at the PostgreSQL database and Storage layer using Supabase Row Level Security (RLS) policies, organization membership helper functions, and org-prefixed private Storage buckets.',
  },
];

export default function HomePage() {
  return (
    <MarketingShell>
      {/* =====================================================================
          1. HERO SECTION (AXROK Architectural Lines + Radial Aura + Boxed H1)
          ===================================================================== */}
      <section className="relative min-h-[820px] pt-32 pb-28 sm:pt-40 sm:pb-36 flex items-center justify-center text-center overflow-hidden">
        <div className="absolute inset-0 ax-hero-aura -z-10" aria-hidden="true" />
        <div className="absolute inset-0 ax-hero-lines opacity-85 -z-10" aria-hidden="true" />
        <div
          className="hidden md:block absolute left-[2%] top-[42%] w-[11%] h-[30%] ax-hero-dots -z-10"
          aria-hidden="true"
        />
        <div
          className="hidden md:block absolute right-[2%] top-[42%] w-[11%] h-[30%] ax-hero-dots -z-10"
          aria-hidden="true"
        />
        <div
          className="absolute inset-x-0 bottom-0 h-44 bg-gradient-to-b from-transparent to-black -z-10"
          aria-hidden="true"
        />

        <div className="max-w-[1120px] mx-auto px-5 flex flex-col items-center">
          <p className="text-xs sm:text-sm font-semibold uppercase tracking-[0.18em] text-[#7a66ff] flex flex-wrap items-center justify-center gap-3">
            <span>One Workspace.</span>
            <span className="text-white/30">·</span>
            <span>Shared Brain.</span>
            <span className="text-white/30">·</span>
            <span>AI Workforce.</span>
          </p>

          <h1 className="mt-6 text-[2.35rem] sm:text-6xl lg:text-[4.35rem] font-medium tracking-[-0.03em] leading-[1.13] text-white max-w-4xl">
            <span className="block">Turn One Founder Objective Into</span>
            <span className="mt-1.5 flex flex-wrap items-center justify-center gap-x-3 gap-y-2">
              <span>Coordinated</span>
              <BoxedWord>Deliverables</BoxedWord>
              <span>That Ship!</span>
            </span>
          </h1>

          <p className="mt-6 text-base sm:text-xl text-white/80 max-w-2xl leading-relaxed">
            AGENCY OS combines a persistent Company Brain with a Chief of Staff orchestrator and
            specialist Research, Product, and Marketing AI agents—built for startups and agencies.
          </p>

          {/* Overlapping Agent Orbs Proof */}
          <div className="mt-7 flex flex-wrap items-center justify-center gap-3 text-sm text-white/65">
            <span className="inline-flex items-center pr-2" aria-hidden="true">
              <span className="w-8 h-8 rounded-full bg-[#4026ec] border border-white/75 flex items-center justify-center text-[10px] font-bold text-white -mr-2">
                CEO
              </span>
              <span className="w-8 h-8 rounded-full bg-[#7a66ff] border border-white/75 flex items-center justify-center text-[10px] font-bold text-white -mr-2">
                RES
              </span>
              <span className="w-8 h-8 rounded-full bg-[#2a1a9e] border border-white/75 flex items-center justify-center text-[10px] font-bold text-white -mr-2">
                PRD
              </span>
              <span className="w-8 h-8 rounded-full bg-[#9d92ff] border border-white/75 flex items-center justify-center text-[10px] font-bold text-[#13141a]">
                MKT
              </span>
            </span>
            <strong className="text-[#7a66ff] font-semibold">4 Coordinated AI Roles</strong>
            <span>Grounded in your verified Company Brain with automatic provider failover</span>
          </div>

          <div className="mt-9 flex flex-wrap items-center justify-center gap-4">
            <RingButton href="/app">Open Command Center</RingButton>
            <Link href="/how-it-works" className="ax-btn-ghost">
              Explore How It Works
            </Link>
          </div>
        </div>
      </section>

      {/* =====================================================================
          2. OVERLAPPING HERO BENTO GRID (Stats + Interactive DAG Showcase)
          ===================================================================== */}
      <section aria-label="Platform snapshot" className="relative z-10 -mt-14 sm:-mt-20 px-4 sm:px-6">
        <div className="max-w-[1100px] mx-auto ax-bento p-4 sm:p-5 grid grid-cols-1 lg:grid-cols-2 gap-5">
          {/* Left Bento 2x2 + Unlock Banner */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="ax-cell p-5 flex flex-col justify-between gap-8 min-h-[210px]">
              <div>
                <div className="flex items-center gap-3 mb-2">
                  <span className="w-9 h-7 rounded-md bg-[#4026ec] flex items-center justify-center text-white text-xs font-bold">
                    AI
                  </span>
                  <b className="ax-display ax-stat-num text-4xl sm:text-[2.65rem] font-normal leading-none">
                    04
                  </b>
                </div>
                <p className="text-xs uppercase tracking-wider text-[#c9c6ff] font-semibold">
                  Coordinated Agents
                </p>
              </div>
              <p className="text-sm text-white/85 leading-relaxed">
                CEO Coordinator, Research Analyst, Product Lead, and Growth Marketer working from
                one plan.
              </p>
            </div>

            <div className="ax-cell p-5 flex flex-col justify-between gap-8 min-h-[210px]">
              <div>
                <div className="flex items-center gap-3 mb-2">
                  <span className="w-8 h-8 rounded-md bg-[#c9c6ff] text-[#13141a] flex items-center justify-center text-xs font-extrabold">
                    ★
                  </span>
                  <b className="ax-display ax-stat-num text-4xl sm:text-[2.65rem] font-normal leading-none">
                    01
                  </b>
                </div>
                <p className="text-xs uppercase tracking-wider text-[#c9c6ff] font-semibold">
                  Shared Company Brain
                </p>
              </div>
              <p className="text-sm text-white/85 leading-relaxed">
                Store profile, files, URLs, and verified decisions once—retrieved selectively via
                pgvector.
              </p>
            </div>

            <Link
              href="/signup"
              className="ax-cell sm:col-span-2 p-6 min-h-[210px] flex flex-col justify-center gap-2.5 group"
            >
              <div className="ax-display uppercase text-2xl sm:text-[1.95rem] leading-[1.15] tracking-[-0.02em] text-white flex flex-wrap items-center gap-3">
                <span>Launch</span>
                <span className="inline-flex items-center px-5 py-1 rounded-full border border-[#7a66ff] bg-[#4026ec]/30 group-hover:bg-[#4026ec] transition-colors text-lg">
                  <span className="transition-transform duration-300 group-hover:translate-x-2">
                    →
                  </span>
                </span>
                <span>Your</span>
              </div>
              <p className="ax-display uppercase text-2xl sm:text-[1.95rem] leading-[1.15] tracking-[-0.02em] text-[#c9c6ff]">
                Isolated Agency Workspace Today!
              </p>
              <span className="text-xs text-white/60 pt-1">
                Includes 6 Supabase features, Realtime task monitor &amp; multi-provider failover.
              </span>
            </Link>
          </div>

          {/* Right Tall Live Execution Preview Cell */}
          <div className="ax-cell min-h-[436px] p-6 flex flex-col justify-between bg-[radial-gradient(circle_at_62%_35%,#2c1aa8,#08061f_62%,#020206)]">
            <div className="flex items-start justify-between gap-4">
              <div>
                <span className="text-[11px] font-mono uppercase tracking-widest text-[#c9c6ff]">
                  Live Orchestration Engine
                </span>
                <h3 className="ax-display text-2xl sm:text-3xl font-medium tracking-tight text-white mt-1">
                  One Command.
                  <br />
                  Full Execution Trace.
                </h3>
              </div>
              <span className="px-2.5 py-1 rounded-full bg-emerald-500/15 border border-emerald-400/35 text-emerald-300 text-[11px] font-semibold">
                Realtime DAG
              </span>
            </div>

            {/* Simulated Live Pipeline Visual */}
            <div className="my-5 space-y-2.5 text-xs">
              <div className="p-3 rounded-lg bg-black/55 border border-[#c9c6ff]/20 flex items-center justify-between">
                <div>
                  <p className="text-[#c9c6ff] font-mono text-[10px] uppercase">
                    Step 0 · CEO Chief of Staff
                  </p>
                  <p className="text-white font-semibold mt-0.5">
                    Decomposed objective into 3 dependency-ordered tasks
                  </p>
                </div>
                <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 text-[10px] font-semibold">
                  Planned
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                {[
                  { role: 'Research Agent', out: 'Market & Competitor Report', state: 'Completed' },
                  { role: 'Product Lead', out: 'Service Tiers & Strategy', state: 'Completed' },
                  { role: 'Growth Lead', out: '7-Day LinkedIn Drafts', state: 'Approval Gate' },
                ].map((node) => (
                  <div
                    key={node.role}
                    className="p-2.5 rounded-lg bg-black/60 border border-[#7a66ff]/35 space-y-1"
                  >
                    <p className="text-[10px] font-mono text-[#c9c6ff]">{node.role}</p>
                    <p className="text-white font-medium leading-snug">{node.out}</p>
                    <p className="text-[10px] text-emerald-300">{node.state}</p>
                  </div>
                ))}
              </div>

              <div className="p-3 rounded-lg bg-[#4026ec]/25 border border-[#7a66ff]/50 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-[#c9c6ff] shrink-0" />
                  <span className="text-white font-medium">
                    Master Executive Brief + 3 Markdown Deliverables Persisted
                  </span>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <RingButton href="/app">Run Live Workflow</RingButton>
              <Link
                href="/how-it-works"
                className="text-xs font-semibold text-[#c9c6ff] hover:text-white inline-flex items-center gap-1"
              >
                Inspect Architecture <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          3. INFINITE CAPABILITY MARQUEE STRIP
          ===================================================================== */}
      <div className="pt-20 pb-12" aria-hidden="true">
        <div className="ax-marquee">
          <div className="ax-marquee-track">
            {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((label, idx) => (
              <span
                key={`${label}-${idx}`}
                className="ax-display whitespace-nowrap text-white/45 hover:text-white transition-colors text-xl sm:text-2xl font-semibold mr-16 sm:mr-24 inline-flex items-center gap-3"
              >
                <span
                  className={
                    idx % 3 === 0
                      ? 'w-4 h-4 rounded-full border-2 border-[#7a66ff]'
                      : idx % 3 === 1
                        ? 'w-3.5 h-3.5 rotate-45 border-2 border-[#c9c6ff]'
                        : 'w-3.5 h-3.5 rounded-sm bg-[#4026ec]'
                  }
                />
                {label}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* =====================================================================
          4. STAGGERED 6-STEP "HOW AGENCY OS WORKS" POSTER GRID
          ===================================================================== */}
      <section className="py-20 px-5 sm:px-10 max-w-[1360px] mx-auto">
        <SectionHead
          tag="How It Works"
          title="From Raw Founder Idea To Structured Deliverables—Step By Step"
          subtitle="No fake progress bars or fragile single-shot prompts. Every workflow stage is persisted in PostgreSQL, grounded in selective memory, and tracked in real time."
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 items-start">
          {HOW_IT_WORKS_STEPS.map((item, idx) => (
            <Link
              key={item.step}
              href={item.href}
              className={`group relative rounded-xl border border-[#c9c6ff]/18 overflow-hidden block h-[390px] transition-transform duration-300 hover:-translate-y-1.5 ${
                item.dark ? 'ax-poster-dark' : 'ax-poster-violet'
              } ${idx % 2 === 1 ? 'lg:mt-10' : ''}`}
            >
              {/* Top Bar: Step Pill + Rotating Diagonal Arrow */}
              <div className="absolute inset-x-4 top-4 z-10 flex items-center justify-between">
                <span className="px-3.5 py-1 rounded-full bg-gradient-to-r from-[#7a66ff] to-[#4026ec] text-white text-xs font-bold shadow-[0_0_0_3px_rgba(255,255,255,0.14)]">
                  {item.step} · {item.tag}
                </span>
                <RoundArrow />
              </div>

              {/* Center Architectural Vector Poster */}
              <div className="absolute inset-0 flex items-center justify-center p-8 pb-24">
                <PosterGraphic variant={item.variant} />
              </div>

              {/* Bottom Info Gradient Overlay */}
              <div className="absolute inset-x-0 bottom-0 p-6 pt-16 bg-gradient-to-t from-black via-black/85 to-transparent">
                <h3 className="text-lg font-semibold text-white">{item.title}</h3>
                <p className="text-xs sm:text-sm text-white/72 mt-1.5 leading-relaxed">
                  {item.description}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* =====================================================================
          5. CONTRAST LAVENDER-PAPER ISLAND (#f3f2ff Rounded-3xl Mosaic!)
          ===================================================================== */}
      <section className="px-3 sm:px-6 my-8">
        <div className="max-w-[1400px] mx-auto ax-paper-island py-20 px-5 sm:px-12">
          <SectionHead
            light
            tag="AI Workforce & Brain"
            title="Four Specialist AI Roles. Ten Deliverable Blueprints. One Shared Brain."
            subtitle="Every agent has strict Zod input/output schemas, bounded token budgets, and explicit source scope—so Research never invents stats and Marketing never auto-publishes."
          />

          <div className="flex justify-center mb-12">
            <RingButton href="/about">Meet The Architecture</RingButton>
          </div>

          {/* AXROK-style Asymmetric Mosaic Grid */}
          <div className="max-w-[1260px] mx-auto grid grid-cols-1 md:grid-cols-12 gap-4">
            {/* Tile A: CEO Orchestrator (5 cols, 2 rows) */}
            <Link
              href="/app/agents"
              className="group md:col-span-5 md:row-span-2 relative rounded-xl overflow-hidden min-h-[360px] ax-poster-violet p-6 flex flex-col justify-between text-white"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono uppercase tracking-wider text-[#c9c6ff]">
                  Role 01 · Coordinator
                </span>
                <RoundArrow />
              </div>
              <div className="my-4 h-44">
                <PosterGraphic variant="orchestrator" />
              </div>
              <div>
                <h3 className="text-xl font-semibold">CEO / Chief of Staff Agent</h3>
                <p className="text-sm text-white/75 mt-1 leading-relaxed">
                  Decomposes objectives into acyclic task plans, avoids duplicate research, and
                  synthesizes the Master Executive Brief.
                </p>
              </div>
            </Link>

            {/* Tile B: Research Agent (4 cols) */}
            <Link
              href="/app/agents"
              className="group md:col-span-4 relative rounded-xl overflow-hidden min-h-[220px] ax-poster-dark p-6 flex flex-col justify-between text-white"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono uppercase tracking-wider text-[#c9c6ff]">
                  Role 02 · Research
                </span>
                <RoundArrow />
              </div>
              <div>
                <h3 className="text-lg font-semibold">Market &amp; Competitor Analyst</h3>
                <p className="text-xs text-white/75 mt-1 leading-relaxed">
                  Synthesizes market sizing &amp; pain points from verified sources while explicitly
                  labeling Assumptions &amp; Unknowns.
                </p>
              </div>
            </Link>

            {/* Tile C: Center Blueprint Stat Tile (3 cols) */}
            <div className="md:col-span-3 rounded-xl ax-stat-grid-tile p-6 flex flex-col justify-center text-white min-h-[220px]">
              <strong className="ax-display text-5xl sm:text-6xl font-normal leading-none">
                10+
              </strong>
              <b className="ax-display text-xl font-medium mt-1">Deliverable Types</b>
              <span className="text-xs uppercase tracking-wider text-white/80 mt-3">
                PRDs · SRS · Strategies · Calendars
              </span>
            </div>

            {/* Tile D: Product & Strategy Agent (4 cols) */}
            <Link
              href="/app/deliverables"
              className="group md:col-span-4 relative rounded-xl overflow-hidden min-h-[220px] bg-white border border-[#4026ec]/20 p-6 flex flex-col justify-between text-[#13141a]"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono uppercase tracking-wider text-[#4026ec] font-semibold">
                  Role 03 · Product &amp; Strategy
                </span>
                <RoundArrow />
              </div>
              <div>
                <h3 className="text-lg font-semibold">Product, PRD &amp; SRS Lead</h3>
                <p className="text-xs text-[#4b4d61] mt-1 leading-relaxed">
                  Generates service packages, PRDs, functional/non-functional specs, user stories,
                  acceptance criteria, and dev tasks.
                </p>
              </div>
            </Link>

            {/* Tile E: Marketing Agent (3 cols) */}
            <Link
              href="/app/approvals"
              className="group md:col-span-3 relative rounded-xl overflow-hidden min-h-[220px] ax-poster-violet p-6 flex flex-col justify-between text-white"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono uppercase tracking-wider text-[#c9c6ff]">
                  Role 04 · Growth
                </span>
                <RoundArrow />
              </div>
              <div>
                <h3 className="text-lg font-semibold">Marketing &amp; Launch Lead</h3>
                <p className="text-xs text-white/75 mt-1 leading-relaxed">
                  Crafts positioning, content calendars, and 7-day LinkedIn drafts queued for
                  Founder Approval.
                </p>
              </div>
            </Link>

            {/* Tile F: Company Brain Full Width Bottom Banner (12 cols) */}
            <Link
              href="/app/knowledge"
              className="group md:col-span-12 relative rounded-xl overflow-hidden bg-[#13141a] text-white p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6"
            >
              <div className="max-w-2xl">
                <span className="text-xs font-mono uppercase tracking-wider text-[#c9c6ff]">
                  Persistent Company Brain · Supabase Storage + pgvector(768)
                </span>
                <h3 className="text-xl sm:text-2xl font-semibold mt-1">
                  Distinguishes Verified Company Facts From Unverified AI Suggestions
                </h3>
                <p className="text-xs sm:text-sm text-white/70 mt-2 leading-relaxed">
                  Upload `.md`, `.txt`, `.csv`, or `.json` briefs, ingest public URLs safely, and
                  promote approved workflow decisions into permanent organizational memory.
                </p>
              </div>
              <div className="shrink-0">
                <RoundArrow />
              </div>
            </Link>
          </div>
        </div>
      </section>

      {/* =====================================================================
          6. GLOWING COMPARISON BOX (AGENCY OS vs Generic Chatbots)
          ===================================================================== */}
      <section className="py-20 px-4 sm:px-8">
        <SectionHead
          tag="Comparison"
          title="What Sets A Coordinated AI Operating System Apart From Chatbots"
        />

        <div className="max-w-[1060px] mx-auto rounded-2xl border border-[#c9c6ff]/18 p-4 grid grid-cols-1 lg:grid-cols-[1.06fr_1fr] gap-5">
          {/* Ours */}
          <div className="ax-compare-ours rounded-2xl p-6 sm:p-8">
            <div className="inline-flex items-center gap-2.5 mb-6">
              <span className="w-8 h-8 rounded-lg bg-[#4026ec] text-white flex items-center justify-center font-bold text-xs">
                AO
              </span>
              <span className="ax-display text-xl font-semibold text-white">
                AGENCY <span className="text-[#c9c6ff]">OS</span>
              </span>
            </div>
            <ul className="space-y-4">
              {COMPARISON_OURS.map((point) => (
                <li key={point} className="flex items-start gap-3 text-sm font-medium text-white">
                  <CheckCircle2 className="w-5 h-5 text-[#c9c6ff] shrink-0 mt-0.5" />
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Disconnected Chatbots */}
          <div className="rounded-2xl bg-[#07070c] border border-[#c9c6ff]/12 p-6 sm:p-8">
            <h3 className="ax-display text-xl font-medium text-white/75 mb-6 min-h-[32px] flex items-center">
              Generic Chatbots &amp; Ad-Hoc Prompts
            </h3>
            <ul className="space-y-4">
              {COMPARISON_OTHERS.map((point) => (
                <li
                  key={point}
                  className="flex items-start gap-3 text-sm font-medium text-white/55"
                >
                  <XCircle className="w-5 h-5 text-[#8a8ca3] shrink-0 mt-0.5" />
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* =====================================================================
          7. WORKFLOW TEMPLATES SHOWCASE (AXROK Review Card Aesthetic)
          ===================================================================== */}
      <section className="py-16">
        <SectionHead
          tag="Ready-To-Run Workflows"
          title="Real Business Objectives You Can Execute Immediately"
          subtitle="Select any template inside the Founder Command Center to watch the CEO, Research, Product, and Marketing agents collaborate live."
        />

        <div className="ax-marquee py-4">
          <div className="ax-marquee-track">
            {[...SCENARIO_TEMPLATES, ...SCENARIO_TEMPLATES].map((tpl, idx) => (
              <article
                key={`${tpl.role}-${idx}`}
                className="w-[340px] sm:w-[420px] shrink-0 mr-6 rounded-xl border border-[#c9c6ff]/20 bg-gradient-to-b from-[#0b0818] to-[#120b29] p-6 transition-transform duration-300 hover:-translate-y-1.5"
              >
                <div className="flex items-center gap-3 pb-4 border-b border-[#c9c6ff]/15">
                  <div className="w-11 h-11 rounded-full bg-[#2a1a9e] border border-[#7a66ff]/50 flex items-center justify-center text-xs font-bold text-[#c9c6ff]">
                    AO
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-sm font-semibold text-white truncate">{tpl.role}</h3>
                    <p className="text-xs text-white/60 truncate">{tpl.city}</p>
                  </div>
                  <span className="ml-auto px-2.5 py-0.5 rounded-full border border-dashed border-[#c9c6ff] text-[#c9c6ff] text-[10px] font-bold uppercase tracking-wider">
                    {tpl.badge}
                  </span>
                </div>
                <p className="mt-4 text-sm text-white/80 leading-relaxed">&ldquo;{tpl.prompt}&rdquo;</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* =====================================================================
          8. FREQUENTLY ASKED QUESTIONS
          ===================================================================== */}
      <section id="faq" className="py-20">
        <SectionHead
          tag="FAQs"
          title="Frequently Asked Questions About AGENCY OS"
        />
        <FAQAccordion items={HOME_FAQS} />
      </section>

      {/* =====================================================================
          9. DRAMATIC CLOSING CTA BANNER
          ===================================================================== */}
      <section className="relative py-28 sm:py-36 px-5 text-center overflow-hidden">
        <div className="absolute inset-0 ax-hero-aura opacity-80 -z-10" aria-hidden="true" />
        <div className="max-w-4xl mx-auto flex flex-col items-center gap-8">
          <h2 className="text-3xl sm:text-5xl lg:text-[3.6rem] font-medium tracking-[-0.025em] leading-[1.18] text-white">
            Turn Your Next Business Objective
            <br />
            Into Real Deliverables Built With{' '}
            <span className="inline-block mt-2">
              <BoxedWord>AGENCY OS</BoxedWord>
            </span>
          </h2>
          <div className="flex flex-wrap items-center justify-center gap-4">
            <RingButton href="/signup">Create Organization Workspace</RingButton>
            <Link href="/pricing" className="ax-btn-ghost">
              View Pricing &amp; Plans
            </Link>
          </div>
        </div>
      </section>
    </MarketingShell>
  );
}
