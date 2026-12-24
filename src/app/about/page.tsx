import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import {
  Database,
  Eye,
  Layers,
  Lock,
  Radio,
  Server,
  ShieldAlert,
  Sparkles,
  Users,
} from 'lucide-react';
import { MarketingShell } from '@/components/marketing/marketing-shell';
import {
  BoxedWord,
  CornerTag,
  RingButton,
  SectionHead,
} from '@/components/marketing/primitives';

export const metadata: Metadata = {
  title: 'About',
  description:
    'Learn about the vision, safety principles, specialist AI workforce, and Supabase architecture behind AGENCY OS.',
};

const CORE_PRINCIPLES = [
  {
    icon: Eye,
    title: 'Epistemic Honesty Over AI Theater',
    description:
      'Agents never pretend to browse live websites when offline, never invent fake citations, and always separate Verified Company Facts from working assumptions and unknowns.',
  },
  {
    icon: ShieldAlert,
    title: 'Human-In-The-Loop By Default',
    description:
      'AGENCY OS reduces repetitive coordination and drafting—it does not take unauthorized external actions. Social posts, campaigns, and key decisions stay under explicit founder approval.',
  },
  {
    icon: Lock,
    title: 'Strict Organization Isolation (RLS)',
    description:
      'Every workspace table and Storage bucket enforces PostgreSQL Row Level Security policies tied to authenticated organization membership.',
  },
  {
    icon: Layers,
    title: 'Vendor-Agnostic Resilience',
    description:
      'Server-only adapters abstract Google Gemini, OpenAI, and optional Anthropic behind one structured output contract with automatic quota and availability failover.',
  },
];

const SUPABASE_PILLARS = [
  {
    icon: Users,
    name: 'Supabase Auth',
    role: 'PKCE session management, email authentication, and SSR middleware route protection.',
  },
  {
    icon: Database,
    name: 'PostgreSQL 15-Table Core',
    role: 'Normalized schema for organizations, profiles, projects, agents, workflows, tasks, deliverables, and approvals.',
  },
  {
    icon: Lock,
    name: 'Row Level Security (RLS)',
    role: 'Database-enforced tenant isolation across all relational tables and private file buckets.',
  },
  {
    icon: Server,
    name: 'Supabase Storage',
    role: 'Private company-files bucket storing uploaded Markdown, text, CSV, and JSON briefs with org-scoped paths.',
  },
  {
    icon: Radio,
    name: 'Supabase Realtime',
    role: 'Live Postgres change subscriptions streaming task status transitions and activity logs to the browser.',
  },
  {
    icon: Sparkles,
    name: 'pgvector (768-dim HNSW)',
    role: 'Semantic similarity retrieval combined with full-text tsvector indexing over Company Brain chunks.',
  },
];

export default function AboutPage() {
  return (
    <MarketingShell>
      {/* Inner Hero */}
      <section className="relative pt-36 pb-20 px-5 text-center ax-inner-aura overflow-hidden">
        <div className="max-w-4xl mx-auto flex flex-col items-center gap-5">
          <CornerTag>About AGENCY OS</CornerTag>
          <h1 className="text-4xl sm:text-6xl font-medium tracking-[-0.03em] leading-[1.12] text-white">
            Not Another Chatbot. An Operating System For <BoxedWord>Builders</BoxedWord>
          </h1>
          <p className="text-base sm:text-lg text-white/75 max-w-2xl leading-relaxed">
            We built AGENCY OS for startup founders, digital agencies, software studios, and lean
            operators who need AI specialists that share institutional memory, coordinate real
            deliverables, and keep humans in command.
          </p>
        </div>
      </section>

      {/* Mission Narrative */}
      <section className="py-14 px-5 sm:px-10 max-w-[1080px] mx-auto">
        <div className="ax-bento p-7 sm:p-11 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-4">
            <CornerTag>Our Core Thesis</CornerTag>
            <h2 className="text-2xl sm:text-3xl font-medium text-white tracking-tight leading-snug">
              Founders Lose Hours Every Day Repeating Context Across Disconnected Tools
            </h2>
            <p className="text-sm sm:text-base text-white/72 leading-relaxed">
              Every time a small agency kicks off a campaign or product sprint, the same company
              positioning, target audience, pricing tiers, and past decisions get re-explained from
              scratch—across research docs, PRD drafts, and marketing threads.
            </p>
            <p className="text-sm sm:text-base text-white/72 leading-relaxed">
              AGENCY OS solves this with a single architectural promise:{' '}
              <strong className="text-white">
                one workspace, one shared Company Brain, and a coordinated AI workforce
              </strong>{' '}
              where every task transition, source citation, and deliverable is durably saved.
            </p>
          </div>

          <div className="lg:col-span-5 grid grid-cols-2 gap-3">
            {[
              { num: '04', label: 'Specialist AI Roles' },
              { num: '10', label: 'Deliverable Formats' },
              { num: '15', label: 'RLS-Protected Tables' },
              { num: '100%', label: 'Human Approval Control' },
            ].map((stat) => (
              <div key={stat.label} className="ax-cell p-5 text-center space-y-1.5">
                <b className="ax-display ax-stat-num text-3xl sm:text-4xl font-normal block">
                  {stat.num}
                </b>
                <p className="text-xs text-white/70 font-medium">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4 Non-Negotiable Principles */}
      <section className="py-16 px-5 sm:px-10 max-w-[1220px] mx-auto">
        <SectionHead
          tag="Operating Principles"
          title="Built For Reliability, Transparency, And Founder Control"
        />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {CORE_PRINCIPLES.map((p) => {
            const Icon = p.icon;
            return (
              <div key={p.title} className="ax-cell p-6 sm:p-7 space-y-3">
                <div className="w-10 h-10 rounded-lg bg-[#4026ec]/25 border border-[#7a66ff]/45 flex items-center justify-center text-[#c9c6ff]">
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="text-lg font-semibold text-white">{p.title}</h3>
                <p className="text-sm text-white/70 leading-relaxed">{p.description}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Contrast Lavender-Paper Island: Infrastructure Stack */}
      <section className="px-3 sm:px-6 my-10">
        <div className="max-w-[1340px] mx-auto ax-paper-island py-16 px-5 sm:px-12">
          <SectionHead
            light
            tag="Technical Foundation"
            title="Powered By Next.js, TypeScript & Six Meaningful Supabase Pillars"
            subtitle="Every database feature serves a concrete user-facing workflow—zero decorative bloat or mock persistence."
          />

          <div className="max-w-5xl mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {SUPABASE_PILLARS.map((pillar) => {
              const Icon = pillar.icon;
              return (
                <div
                  key={pillar.name}
                  className="rounded-xl bg-white border border-[#4026ec]/18 p-5 space-y-2.5 shadow-sm"
                >
                  <div className="w-9 h-9 rounded-lg bg-[#4026ec]/10 text-[#4026ec] flex items-center justify-center">
                    <Icon className="w-4 h-4" />
                  </div>
                  <h3 className="text-base font-semibold text-[#13141a]">{pillar.name}</h3>
                  <p className="text-xs text-[#4b4d61] leading-relaxed">{pillar.role}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Who Uses AGENCY OS + CTA */}
      <section className="py-20 px-5 text-center max-w-4xl mx-auto space-y-7">
        <CornerTag>Who We Serve</CornerTag>
        <h2 className="text-3xl sm:text-5xl font-medium tracking-tight text-white">
          Designed For Solo Founders, Digital Agencies &amp; Product Studios
        </h2>
        <p className="text-sm sm:text-base text-white/70 max-w-2xl mx-auto leading-relaxed">
          Whether you are launching a new agency, scoping a client software build, or aligning
          research and go-to-market campaigns, AGENCY OS gives your team a persistent brain that
          compounds with every workflow.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
          <RingButton href="/signup">Start Your Workspace</RingButton>
          <Link href="/contact" className="ax-btn-ghost">
            Talk To Our Team
          </Link>
        </div>
      </section>
    </MarketingShell>
  );
}
