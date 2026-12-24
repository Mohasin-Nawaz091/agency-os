import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import {
  Brain,
  CheckCircle2,
  Cpu,
  FileText,
  GitBranch,
  RefreshCw,
  ShieldCheck,
  Zap,
} from 'lucide-react';
import { MarketingShell } from '@/components/marketing/marketing-shell';
import {
  BoxedWord,
  CornerTag,
  RingButton,
  SectionHead,
} from '@/components/marketing/primitives';

export const metadata: Metadata = {
  title: 'How It Works',
  description:
    'Understand how AGENCY OS turns one business objective into dependency-ordered specialist AI execution, Company Brain memory retrieval, and review-ready deliverables.',
};

const PIPELINE_STAGES = [
  {
    num: '01',
    phase: 'Workspace & Company Brain Setup',
    title: 'Teach Your Workspace Once—Never Repeat Context Again',
    summary:
      'Create your isolated organization workspace backed by Supabase Row Level Security. Save your Company Profile (industry, services, brand voice, target market, goals) and add verified decisions, public URLs, or uploaded documents.',
    bullets: [
      'Deterministic compact profile summary (<220 tokens) cached automatically on save',
      'Uploaded .md, .txt, .csv, and .json files stored in org-isolated Supabase Storage',
      'SHA-256 content hashing prevents redundant re-chunking or re-embedding',
      'Every item labeled by trust tier: Verified Fact, Imported Source, or AI Suggestion',
    ],
  },
  {
    num: '02',
    phase: 'Founder Command & Idempotent Persistence',
    title: 'Submit One High-Level Objective With Execution Guardrails',
    summary:
      'From the Founder Command Center, enter a plain-English business request, optionally scope it to a client Project, and choose Economical (fast Flash/Mini models) or Quality execution mode.',
    bullets: [
      'Workflow record is persisted to PostgreSQL BEFORE any AI model call begins',
      'Deterministic idempotency keys prevent duplicate runs from rapid double-clicks',
      'Prior relevant Company Brain memory is retrieved immediately for planning context',
    ],
  },
  {
    num: '03',
    phase: 'CEO / Chief of Staff Orchestration',
    title: 'Dependency-Ordered DAG Planning Across Specialists',
    summary:
      'The CEO Coordinator Agent analyzes your objective, selects only the required enabled specialists (Research, Product, Marketing), and persists 2–4 non-redundant tasks into a strict Directed Acyclic Graph (DAG).',
    bullets: [
      'Sanitizes dependencies to guarantee zero circular references or duplicate research',
      'Assigns a targeted knowledge_query and bounded token budget to every task',
      'Automatically flags external-facing social/campaign tasks for Founder Approval',
    ],
  },
  {
    num: '04',
    phase: 'Selective Hybrid Retrieval & Parallel Wave Execution',
    title: 'Specialists Execute Concurrently With Live Realtime Telemetry',
    summary:
      'Tasks whose prerequisites are complete execute concurrently in waves. Each specialist retrieves only top-scoring Company Brain chunks (hybrid keyword + trust boost + pgvector cosine similarity) and receives concise upstream executive summaries.',
    bullets: [
      'Supabase Realtime streams every queued → running → completed transition without polling',
      'Research Agent labels Assumptions & Unknowns—never inventing fake citations',
      'Product Agent generates PRDs, SRS specs, service tiers, user stories & dev tasks',
      'Marketing Agent crafts positioning, content calendars & 7-day social launch drafts',
    ],
  },
  {
    num: '05',
    phase: 'Automatic AI Provider Failover & Single-Task Retry',
    title: 'Resilient Against Rate Limits, Quota Exhaustion & Outages',
    summary:
      'Every LLM call runs through a vendor-agnostic server adapter supporting Gemini, OpenAI, and optional Anthropic. Errors are classified before deciding whether to retry, repair JSON, or switch providers.',
    bullets: [
      'HTTP 429 quota/rate-limit or 5xx errors automatically failover to the next configured provider',
      'HTTP 400 malformed input errors stop cleanly without burning credits across vendors',
      'Completed tasks are saved immediately—retrying a failed task NEVER reruns finished work',
    ],
  },
  {
    num: '06',
    phase: 'Master Executive Synthesis, Approval Gate & Memory Loop',
    title: 'Unified Output With the Founder Always in Control',
    summary:
      'Once specialist deliverables are saved, the CEO Coordinator synthesizes a Combined Master Executive Brief. External drafts wait safely in the Approval Center, and approved takeaways feed back into Company Memory.',
    bullets: [
      'View, edit raw Markdown, copy to clipboard, or export any deliverable as .md',
      'One-click "Save to Brain" promotes approved outputs into Verified Company Facts',
      'Full reviewer audit trail records who approved or rejected each external draft and when',
    ],
  },
];

const TOKEN_EFFICIENCY_RULES = [
  {
    icon: Brain,
    title: 'Selective Chunk Retrieval',
    detail:
      'Filters by organization, project, and trust status first, sending only the top 4–5 matching chunks (~750 chars each) instead of raw files.',
  },
  {
    icon: Cpu,
    title: 'Tiered Model Routing',
    detail:
      'Uses fast economical models for routing, classification, and planning while reserving deeper token budgets for complex PRDs and strategies.',
  },
  {
    icon: GitBranch,
    title: 'Concise Inter-Agent Handoffs',
    detail:
      'Downstream Product and Marketing agents receive structured executive summaries from upstream Research rather than bloated raw transcripts.',
  },
  {
    icon: RefreshCw,
    title: 'Granular Single-Task Retry',
    detail:
      'If task 3 of 4 fails due to network or quota exhaustion, tasks 1 and 2 remain saved—retry re-executes only task 3.',
  },
  {
    icon: Zap,
    title: 'Content-Hash Deduplication',
    detail:
      'SHA-256 content hashes skip re-chunking and re-embedding unchanged documents and prevent duplicate workflow memories.',
  },
  {
    icon: ShieldCheck,
    title: 'Zero-Token Deterministic Ops',
    detail:
      'Profile compaction, dependency DAG sanitization, status rollups, and Markdown formatting run deterministically in TypeScript with zero LLM calls.',
  },
];

export default function HowItWorksPage() {
  return (
    <MarketingShell>
      {/* Inner Hero */}
      <section className="relative pt-36 pb-20 px-5 text-center ax-inner-aura overflow-hidden">
        <div className="max-w-4xl mx-auto flex flex-col items-center gap-5">
          <CornerTag>System Workflow &amp; Architecture</CornerTag>
          <h1 className="text-4xl sm:text-6xl font-medium tracking-[-0.03em] leading-[1.12] text-white">
            How <BoxedWord>AGENCY OS</BoxedWord> Orchestrates Real Business Work
          </h1>
          <p className="text-base sm:text-lg text-white/75 max-w-2xl leading-relaxed">
            Every founder command moves through a deterministic 6-stage pipeline—combining durable
            Supabase state, selective Company Brain recall, parallel specialist agents, and human
            approval control.
          </p>
          <div className="pt-2 flex flex-wrap justify-center gap-3">
            <RingButton href="/app">Try It Live In Command Center</RingButton>
            <Link href="/signup" className="ax-btn-ghost">
              Create Workspace
            </Link>
          </div>
        </div>
      </section>

      {/* 6-Stage Detailed Timeline */}
      <section className="py-16 px-5 sm:px-10 max-w-[1160px] mx-auto space-y-6">
        {PIPELINE_STAGES.map((stage) => (
          <article
            key={stage.num}
            className="ax-cell p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-[200px_1fr] gap-6 items-start"
          >
            <div className="space-y-2">
              <span className="ax-display ax-stat-num text-5xl font-normal leading-none block">
                {stage.num}
              </span>
              <p className="text-xs font-mono uppercase tracking-wider text-[#c9c6ff]">
                {stage.phase}
              </p>
            </div>

            <div className="space-y-4">
              <h2 className="text-xl sm:text-2xl font-medium text-white tracking-tight">
                {stage.title}
              </h2>
              <p className="text-sm sm:text-base text-white/72 leading-relaxed">{stage.summary}</p>
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2">
                {stage.bullets.map((b) => (
                  <li
                    key={b}
                    className="flex items-start gap-2.5 text-xs sm:text-sm text-white/85 bg-white/[0.03] border border-[#c9c6ff]/12 rounded-lg p-3"
                  >
                    <CheckCircle2 className="w-4 h-4 text-[#7a66ff] shrink-0 mt-0.5" />
                    <span>{b}</span>
                  </li>
                ))}
              </ul>
            </div>
          </article>
        ))}
      </section>

      {/* Contrast Lavender-Paper Island: Live Walkthrough Example */}
      <section className="px-3 sm:px-6 my-12">
        <div className="max-w-[1320px] mx-auto ax-paper-island py-16 px-5 sm:px-12">
          <SectionHead
            light
            tag="End-To-End Walkthrough"
            title="What Happens When You Submit One Agency Launch Prompt"
            subtitle="Example objective: “Help me launch a digital marketing agency targeting SMEs. Research the market, define our positioning, create service packages, and prepare a 7-day LinkedIn campaign.”"
          />

          <div className="max-w-5xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-4">
            {[
              {
                role: '1. CEO Coordinator',
                badge: 'Plan Persisted',
                desc: 'Creates 3 linked tasks in PostgreSQL: Market Research → Service Architecture & Strategy → 7-Day LinkedIn Campaign (Approval Required).',
              },
              {
                role: '2. Research Specialist',
                badge: 'Deliverable #1',
                desc: 'Retrieves Company Brain profile & notes, analyzes SME segments & competitor gaps, and outputs a Research Report with explicit Assumptions & Unknowns.',
              },
              {
                role: '3. Product & Strategy',
                badge: 'Deliverable #2',
                desc: 'Uses the Research summary to build 3 tiered retainer packages, pricing guardrails, SLA scope, and a 30-60-90 day execution roadmap.',
              },
              {
                role: '4. Marketing + Synthesis',
                badge: 'Deliverable #3 + Master Brief',
                desc: 'Drafts 7 hook-driven LinkedIn posts queued in Approval Center, while the CEO synthesizes one unified Master Executive Brief.',
              },
            ].map((card) => (
              <div
                key={card.role}
                className="rounded-xl bg-white border border-[#4026ec]/20 p-5 flex flex-col justify-between gap-4 shadow-sm"
              >
                <div className="space-y-2">
                  <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#4026ec]/10 text-[#4026ec] text-[11px] font-bold">
                    {card.badge}
                  </span>
                  <h3 className="text-base font-semibold text-[#13141a]">{card.role}</h3>
                  <p className="text-xs text-[#4b4d61] leading-relaxed">{card.desc}</p>
                </div>
                <div className="pt-2 border-t border-[#13141a]/10 flex items-center gap-1.5 text-[11px] font-semibold text-[#4026ec]">
                  <FileText className="w-3.5 h-3.5" />
                  Saved in Supabase
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Credit & Context Efficiency Engineering */}
      <section className="py-20 px-5 sm:px-10 max-w-[1240px] mx-auto">
        <SectionHead
          tag="Credit & Token Discipline"
          title="Engineered To Minimize API Spend Without Sacrificing Depth"
          subtitle="Built-in guardrails ensure you never burn tokens re-sending whole repositories or rerunning completed tasks."
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {TOKEN_EFFICIENCY_RULES.map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.title} className="ax-cell p-6 space-y-3">
                <div className="w-10 h-10 rounded-lg bg-[#4026ec]/25 border border-[#7a66ff]/40 flex items-center justify-center text-[#c9c6ff]">
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="text-base font-semibold text-white">{item.title}</h3>
                <p className="text-xs sm:text-sm text-white/68 leading-relaxed">{item.detail}</p>
              </div>
            );
          })}
        </div>

        <div className="mt-14 text-center">
          <RingButton href="/app">Execute Your First Workflow</RingButton>
        </div>
      </section>
    </MarketingShell>
  );
}
