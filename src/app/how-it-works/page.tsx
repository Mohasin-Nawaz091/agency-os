import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { CheckCircle2, FileText } from 'lucide-react';
import { MarketingShell } from '@/components/marketing/marketing-shell';
import {
  ClosingTunnelCanvas,
  HeroWaveCanvas,
  Poster3D,
  type PosterTone,
  type SculptureArt,
} from '@/components/marketing/three-scenes';
import {
  BoxedWord,
  CornerTag,
  RingButton,
  SectionHead,
} from '@/components/marketing/primitives';

export const metadata: Metadata = {
  title: 'How It Works',
  description:
    'See how AGENCY OS turns one business objective into coordinated specialist execution, shared Company Brain recall, and ready-to-review deliverables.',
};

const PIPELINE_STAGES: Array<{
  num: string;
  phase: string;
  title: string;
  summary: string;
  art: SculptureArt;
  tone: PosterTone;
  bullets: string[];
}> = [
  {
    num: '01',
    phase: 'Your Shared Company Brain',
    title: 'Teach Your Workspace Once—Never Start From A Blank Page Again',
    summary:
      'Set up your private organization workspace and save your company identity: your industry, offers, target customers, brand voice, and strategic goals—alongside reference documents, notes, and key decisions.',
    art: 'network',
    tone: 'violet',
    bullets: [
      'Captures your positioning, voice, and goals in a concise always-ready brief',
      'Accepts notes, decisions, public web pages, and uploaded reference files',
      'Clearly separates verified company facts from new AI suggestions',
      'Keeps every client project neatly organized in its own isolated context',
    ],
  },
  {
    num: '02',
    phase: 'One Calm Command',
    title: 'Describe The Outcome You Need In Plain Language',
    summary:
      'Open the Founder Command Center and write your business objective once—whether launching a new service line, researching a market, shaping a product brief, or preparing a multi-day campaign.',
    art: 'cursor',
    tone: 'dark',
    bullets: [
      'Choose Economical mode for rapid daily drafts or Quality mode for deep strategy',
      'Scope work to a specific client engagement or across your whole company',
      'Saves your request before any work begins so progress is never lost',
    ],
  },
  {
    num: '03',
    phase: 'Chief Of Staff Direction',
    title: 'Your Coordinator Maps A Clear, Non-Redundant Team Plan',
    summary:
      'Before any specialist starts writing, the Chief of Staff reviews your objective and saved memory, breaks the work into two to four focused steps, and assigns each step to the right specialist in natural order.',
    art: 'timeline',
    tone: 'violet',
    bullets: [
      'Ensures Market Research finishes before Strategy and Campaigns build upon it',
      'Eliminates duplicate research so specialists stay focused and fast',
      'Automatically marks outward social posts and campaigns for founder sign-off',
    ],
  },
  {
    num: '04',
    phase: 'Coordinated Specialist Craft',
    title: 'Research, Product, And Marketing Minds Build On Each Other',
    summary:
      'Each specialist pulls only the relevant pieces of your Company Brain, cites the sources it used, and hands a crisp executive summary forward to the next colleague—while you watch real progress live.',
    art: 'layers',
    tone: 'dark',
    bullets: [
      'Research Specialist maps customer pain points and openly lists assumptions & unknowns',
      'Product Lead structures service packages, requirements, milestones, and action tasks',
      'Growth Lead writes positioning, content calendars, and voice-matched campaign drafts',
      'Seamless backup model routing keeps work moving even if a primary provider is busy',
    ],
  },
  {
    num: '05',
    phase: 'Deliverables & Executive Synthesis',
    title: 'Receive Individual Documents Plus One Unified Master Brief',
    summary:
      'Every specialist saves a clean, structured document as soon as its step finishes—and your Chief of Staff combines all findings into one cohesive Master Executive Brief with immediate next steps.',
    art: 'design',
    tone: 'violet',
    bullets: [
      'Read formatted reports or switch into full editing mode anytime',
      'One-click copy or clean Markdown file download for client handoff',
      'Retry a single interrupted step without redoing completed documents',
    ],
  },
  {
    num: '06',
    phase: 'Founder Sign-Off & Compounding Memory',
    title: 'Approve What Ships And Save What Matters For Tomorrow',
    summary:
      'Outward campaigns wait safely in your Approval Center until you review and sign off. With one click, promote your favorite strategic decisions into Verified Company Memory so your next workflow starts even smarter.',
    art: 'shield',
    tone: 'dark',
    bullets: [
      'Zero unauthorized publishing—every external draft awaits human review',
      'Edit summaries, leave reviewer notes, and track who approved what and when',
      'Approved takeaways feed back into your Company Brain for future projects',
    ],
  },
];

export default function HowItWorksPage() {
  return (
    <MarketingShell>
      {/* 3D Inner Hero */}
      <section className="ax-3d-section min-h-[660px] pt-36 pb-24 px-5 flex items-center justify-center text-center">
        <div className="absolute inset-0 ax-inner-aura z-0" aria-hidden="true" />
        <HeroWaveCanvas variant="workflow" />
        <div className="absolute inset-0 ax-hero-lines opacity-70 z-[1]" aria-hidden="true" />
        <div
          className="absolute inset-x-0 bottom-0 h-36 bg-gradient-to-b from-transparent to-black z-[2] pointer-events-none"
          aria-hidden="true"
        />
        <div className="ax-hero-text-shield" aria-hidden="true" />

        <div className="relative z-20 max-w-4xl mx-auto flex flex-col items-center gap-5">
          <div data-reveal="true">
            <CornerTag>The Workflow</CornerTag>
          </div>
          <h1 className="text-4xl sm:text-6xl font-medium tracking-[-0.03em] leading-[1.12] text-white">
            How <BoxedWord>AGENCY OS</BoxedWord> Turns One Brief Into Coordinated Work
          </h1>
          <p
            data-reveal="true"
            className="text-base sm:text-lg text-white/75 max-w-2xl leading-relaxed"
          >
            Follow the six calm steps that take a raw business goal from your Command Center through
            specialist research, strategy, and creative execution—while keeping you in total
            control.
          </p>
          <div data-reveal="true" className="pt-2 flex flex-wrap justify-center gap-3">
            <RingButton href="/app">Run A Live Workflow</RingButton>
            <Link href="/signup" className="ax-btn-ghost">
              Create Workspace
            </Link>
          </div>
        </div>
      </section>

      {/* 6-Stage Detailed Timeline With Real 3D Studio Sculptures */}
      <section className="py-14 px-5 sm:px-10 max-w-[1200px] mx-auto space-y-7">
        {PIPELINE_STAGES.map((stage, idx) => (
          <article
            key={stage.num}
            data-reveal="true"
            className="ax-cell p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-[260px_1fr] gap-7 items-center group"
          >
            <div className="relative h-56 lg:h-64 rounded-xl overflow-hidden border border-[#c9c6ff]/20">
              <Poster3D
                art={stage.art}
                tone={stage.tone}
                aspect={1.05}
                turn={idx % 2 ? 0.38 : -0.38}
              />
              <div className="absolute top-3 left-3 px-3 py-1 rounded-full bg-black/75 border border-white/20 text-xs font-mono font-bold text-[#c9c6ff]">
                Step {stage.num}
              </div>
            </div>

            <div className="space-y-4">
              <p className="text-xs font-mono uppercase tracking-wider text-[#7a66ff] font-semibold">
                {stage.phase}
              </p>
              <h2 className="text-xl sm:text-2xl font-medium text-white tracking-tight">
                {stage.title}
              </h2>
              <p className="text-sm sm:text-base text-white/72 leading-relaxed">{stage.summary}</p>
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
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

      {/* Contrast Lavender-Paper Island: Real Agency Walkthrough */}
      <section className="px-3 sm:px-6 my-14">
        <div className="max-w-[1340px] mx-auto ax-paper-island py-18 px-5 sm:px-12">
          <SectionHead
            light
            tag="A Real Example"
            title="Watch One Agency Launch Request Unfold Across Four Minds"
            subtitle="Prompt: “Help me launch a digital marketing agency targeting small businesses. Research the market, define our positioning, create service packages, and prepare a 7-day LinkedIn campaign.”"
          />

          <div className="max-w-5xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-4">
            {[
              {
                role: '1. Chief Of Staff',
                badge: 'Team Plan',
                desc: 'Maps three connected steps so Research informs Service Packaging, and Service Packaging informs the LinkedIn launch.',
              },
              {
                role: '2. Research Analyst',
                badge: 'Market Report',
                desc: 'Identifies underserved small-business segments, buyer pain points, and clearly highlights assumptions to validate.',
              },
              {
                role: '3. Product & Strategy',
                badge: 'Offer & Roadmap',
                desc: 'Designs three clear retainer tiers, deliverables scope, pricing guardrails, and a 30-60-90 day operating plan.',
              },
              {
                role: '4. Growth + Master Brief',
                badge: 'Campaign + Synthesis',
                desc: 'Writes seven day-by-day LinkedIn drafts queued for your sign-off, plus one combined Master Executive Brief.',
              },
            ].map((card) => (
              <div
                key={card.role}
                data-reveal="true"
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
                  Ready to edit &amp; export
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 3D Closing Tunnel CTA */}
      <section className="ax-3d-section min-h-[560px] py-24 px-5 grid place-items-center text-center">
        <ClosingTunnelCanvas />
        <div className="absolute inset-0 ax-closing-vignette" aria-hidden="true" />
        <div className="relative z-20 max-w-3xl mx-auto flex flex-col items-center gap-7">
          <h2
            data-reveal="true"
            className="text-3xl sm:text-5xl font-medium tracking-[-0.025em] leading-[1.18] text-white"
          >
            Put Your <BoxedWord>AI Workforce</BoxedWord> To Work On A Real Goal Today
          </h2>
          <div data-reveal="true">
            <RingButton href="/app">Launch Command Center</RingButton>
          </div>
        </div>
      </section>
    </MarketingShell>
  );
}
