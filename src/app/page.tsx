import React from 'react';
import Link from 'next/link';
import { CheckCircle2, XCircle } from 'lucide-react';
import { MarketingShell } from '@/components/marketing/marketing-shell';
import { FAQAccordion, type FAQEntry } from '@/components/marketing/faq-accordion';
import {
  BentoShowreelCanvas,
  ClosingTunnelCanvas,
  HeroWaveCanvas,
  Poster3D,
} from '@/components/marketing/three-scenes';
import {
  DraggableImpactRail,
  InteractiveVisionShowcase,
  VelocityMarquee,
  type DialStoryChapter,
  type ImpactRailCard,
} from '@/components/marketing/motion-engine';
import {
  BoxedWord,
  RingButton,
  RoundArrow,
  SectionHead,
} from '@/components/marketing/primitives';

const MARQUEE_SKILLS = [
  'Company Brain Memory',
  'Market Positioning',
  'Competitor Research',
  'Product Strategy',
  'Service Packaging',
  'Launch Campaigns',
  'Content Calendars',
  'Founder Sign-Off',
];

const IMPACT_CARDS: ImpactRailCard[] = [
  {
    tag: '01 · Brief',
    title: 'Start With One Clear Goal',
    text: 'Describe what you want to launch, research, or ship—once, in plain language.',
    art: 'cursor',
    tone: 'violet',
    href: '/how-it-works',
  },
  {
    tag: '02 · Recall',
    title: 'Draw From Shared Memory',
    text: 'Your workspace recalls your brand voice, offers, and past decisions automatically.',
    art: 'network',
    tone: 'dark',
    href: '/how-it-works',
  },
  {
    tag: '03 · Plan',
    title: 'Chief Of Staff Maps The Plan',
    text: 'A coordinator breaks the goal into focused steps so specialists never repeat work.',
    art: 'timeline',
    tone: 'violet',
    href: '/how-it-works',
  },
  {
    tag: '04 · Craft',
    title: 'Specialists Work Together',
    text: 'Research, Product, and Marketing minds build on each other’s findings in sequence.',
    art: 'layers',
    tone: 'dark',
    href: '/how-it-works',
  },
  {
    tag: '05 · Package',
    title: 'Shape Real Deliverables',
    text: 'Receive complete strategies, product briefs, and multi-day campaigns ready to refine.',
    art: 'design',
    tone: 'violet',
    href: '/how-it-works',
  },
  {
    tag: '06 · Approve',
    title: 'You Hold Final Sign-Off',
    text: 'Every outward campaign stays a draft until you review, edit, and approve it.',
    art: 'shield',
    tone: 'dark',
    href: '/how-it-works',
  },
];

const SCENARIO_ROW_A = [
  {
    who: 'Agency Launch Playbook',
    role: 'Positioning & 7-Day Campaign',
    badge: 'Workflow',
    quote:
      'Research underserved small-business niches, craft our agency positioning, structure three retainer tiers, and draft a seven-day LinkedIn launch.',
  },
  {
    who: 'Product Studio Sprint',
    role: 'Requirements & Execution Plan',
    badge: 'Workflow',
    quote:
      'Study how agencies onboard retainer clients, write a clear product requirements brief with user stories, and prepare our client rollout note.',
  },
  {
    who: 'B2B Growth Reset',
    role: 'Market Angle & Content Calendar',
    badge: 'Workflow',
    quote:
      'Audit our current offer against mid-market buyers, sharpen our messaging pillars, and map a two-week founder content calendar.',
  },
  {
    who: 'Client Discovery To Scope',
    role: 'Strategy & Milestone Brief',
    badge: 'Workflow',
    quote:
      'Turn our discovery notes and brand guidelines into a structured project brief, open assumptions list, and 30-60-90 day roadmap.',
  },
];

const SCENARIO_ROW_B = [
  {
    who: 'New Service Line',
    role: 'Offer Design & Pitch Narrative',
    badge: 'Workflow',
    quote:
      'Design a fixed-scope audit offer for ecommerce founders, define deliverables and pricing guardrails, and write three outreach angles.',
  },
  {
    who: 'Quarterly Strategy Brief',
    role: 'Executive Alignment Pack',
    badge: 'Workflow',
    quote:
      'Combine our saved decisions from last quarter into a focused growth thesis, priority initiatives, and a launch checklist.',
  },
  {
    who: 'Campaign Refresh',
    role: 'Voice-Matched Social Series',
    badge: 'Workflow',
    quote:
      'Use our saved brand voice and customer pain points to draft a week of practical, zero-hype founder posts queued for review.',
  },
  {
    who: 'Competitive Breakdown',
    role: 'Gaps, Risks & Unknowns',
    badge: 'Workflow',
    quote:
      'Compare three positioning angles in our category, separate verified facts from open assumptions, and recommend our clearest wedge.',
  },
];

const COMPARISON_OURS = [
  'One persistent Company Brain remembers your voice, offers, and approved decisions',
  'Chief of Staff coordinates dedicated Research, Product, and Marketing specialists',
  'Every finished document is saved as you go—retry a single step without starting over',
  'Seamless backup routing keeps work moving even if a primary AI model is busy',
  'Outward campaigns wait in your Approval Center—nothing ever publishes unapproved',
  'Every client and organization lives in its own strictly private workspace',
];

const COMPARISON_OTHERS = [
  'Re-explaining your business, tone, and audience in every blank chat window',
  'One overloaded prompt trying to guess research, strategy, and copy at once',
  'Losing momentum and context the moment a tab closes or a model hits a limit',
  'Generic filler that blurs verified company facts with unexamined guesswork',
  'Important decisions buried inside endless scrolling chat histories',
  'Work scattered across six disconnected docs, notes, and prompt templates',
];

const DIAL_CHAPTERS: DialStoryChapter[] = [
  {
    step: '01',
    label: 'The Blank-Chat Trap',
    text: 'Founders waste hours every week re-explaining who they are to tools that forget tomorrow.',
    shape: 'shapes',
  },
  {
    step: '02',
    label: 'A Living Company Brain',
    text: 'Store your positioning, briefs, and hard-won decisions once so context compounds.',
    shape: 'network',
  },
  {
    step: '03',
    label: 'Coordinated Direction',
    text: 'One Chief of Staff turns a messy business goal into a calm, ordered execution plan.',
    shape: 'tracks',
  },
  {
    step: '04',
    label: 'Specialist Craft',
    text: 'Dedicated Research, Product, and Marketing minds produce work you can actually ship.',
    shape: 'layers',
  },
  {
    step: '05',
    label: 'Founder In Command',
    text: 'You review every draft, approve what goes live, and decide what becomes company truth.',
    shape: 'shield',
  },
];

const HOME_FAQS: FAQEntry[] = [
  {
    question: 'What is AGENCY OS in simple terms?',
    answer:
      'AGENCY OS is a shared workspace where your company’s memory and a coordinated team of AI specialists work side by side. You give one business objective, a Chief of Staff plans the work across Research, Product, and Marketing specialists, and you get structured, editable deliverables plus one unified executive brief.',
  },
  {
    question: 'How does the Company Brain remember our agency or startup?',
    answer:
      'You save your company identity—what you sell, who you serve, how you speak, and what goals matter right now—alongside notes, uploaded briefs, and key decisions. Whenever an agent works on a task, it pulls only the specific context relevant to that step and cites which sources it used.',
  },
  {
    question: 'Does AGENCY OS separate real facts from AI suggestions?',
    answer:
      'Yes. AGENCY OS never treats every AI sentence as official company truth. Verified facts you approve, reference documents you upload, and new AI suggestions are clearly labeled—and our Research specialist explicitly lists open assumptions and unknowns so you know what still needs real-world validation.',
  },
  {
    question: 'Will it ever post to social media or contact clients automatically?',
    answer:
      'Never. Every external campaign, social post series, or launch calendar is created strictly as a draft inside your Approval Center. You stay in complete creative control to edit, approve, or reject every piece of work.',
  },
  {
    question: 'What happens if an AI provider slows down or reaches a limit mid-workflow?',
    answer:
      'Every completed step is saved immediately, and AGENCY OS can automatically route remaining work to a backup configured AI provider—or let you retry just the single interrupted step later without redoing finished deliverables.',
  },
];

export default function HomePage() {
  return (
    <MarketingShell>
      {/* =====================================================================
          1. HERO SECTION (3D WebGL Wave Field + Wireframe Polyhedra + Split Reveal)
          ===================================================================== */}
      <section className="ax-hero-section ax-3d-section min-h-[840px] pt-32 pb-32 sm:pt-40 sm:pb-40 flex items-center justify-center text-center">
        <div className="absolute inset-0 ax-hero-aura z-0" aria-hidden="true" />
        <HeroWaveCanvas variant="home" />
        <div className="absolute inset-0 ax-hero-lines opacity-85 z-[1]" aria-hidden="true" />
        <div
          className="hidden md:block absolute left-[2%] top-[42%] w-[11%] h-[30%] ax-hero-dots z-[1]"
          aria-hidden="true"
        />
        <div
          className="hidden md:block absolute right-[2%] top-[42%] w-[11%] h-[30%] ax-hero-dots z-[1]"
          aria-hidden="true"
        />
        <div
          className="absolute inset-x-0 bottom-0 h-44 bg-gradient-to-b from-transparent to-black z-[2] pointer-events-none"
          aria-hidden="true"
        />
        <div className="ax-hero-text-shield" aria-hidden="true" />

        <div className="ax-hero-copy relative z-20 max-w-[1120px] mx-auto px-5 flex flex-col items-center will-change-transform">
          <p className="ax-hero-enter-1 text-xs sm:text-base font-semibold uppercase tracking-[0.14em] text-[#7a66ff] flex flex-wrap items-center justify-center gap-3">
            <span>Think.</span>
            <span>Coordinate.</span>
            <span>Deliver.</span>
          </p>

          <h1 className="ax-hero-enter-2 mt-6 text-[2.4rem] sm:text-6xl lg:text-[4.35rem] font-medium tracking-[-0.03em] leading-[1.14] text-white max-w-4xl">
            <span className="block">Turn One Founder Direction Into</span>
            <span className="mt-1.5 flex flex-wrap items-center justify-center gap-x-3 gap-y-2">
              <span>Real</span>
              <BoxedWord className="ax-hero-box-enter">Agency Work</BoxedWord>
              <span>That Ships!</span>
            </span>
          </h1>

          <p className="ax-hero-enter-3 mt-6 text-base sm:text-xl text-white/80 max-w-2xl leading-relaxed">
            One shared Company Brain and a coordinated AI workforce of Chief of Staff, Research,
            Product, and Marketing specialists—built for founders who value clarity and control.
          </p>

          <div className="ax-hero-enter-3 mt-7 flex flex-wrap items-center justify-center gap-3 text-sm text-white/65">
            <span className="inline-flex items-center pr-2" aria-hidden="true">
              <span className="w-8 h-8 rounded-full bg-[#4026ec] border border-white/80 inline-block -mr-2.5" />
              <span className="w-8 h-8 rounded-full bg-[#7a66ff] border border-white/80 inline-block -mr-2.5" />
              <span className="w-8 h-8 rounded-full bg-[#2a1a9e] border border-white/80 inline-block -mr-2.5" />
              <span className="w-8 h-8 rounded-full bg-[#9d92ff] border border-white/80 inline-block" />
            </span>
            <strong className="text-[#7a66ff] font-semibold">Four Specialist Minds</strong>
            <span>One calm workspace where context compounds with every project</span>
          </div>

          <div className="ax-hero-enter-4 mt-9 flex flex-wrap items-center justify-center gap-4">
            <RingButton href="/app">Open Command Center</RingButton>
            <Link href="/how-it-works" className="ax-btn-ghost">
              See How It Works
            </Link>
          </div>
        </div>
      </section>

      {/* =====================================================================
          2. SCROLL-SCRUBBED 3D PERSPECTIVE BENTO + LIVE 3D SHOWREEL CANVAS
          ===================================================================== */}
      <section
        aria-label="Workspace overview"
        className="ax-bento-scrub-wrap relative z-10 -mt-16 sm:-mt-24 px-4 sm:px-6"
      >
        <div className="ax-bento-scrub max-w-[1090px] mx-auto ax-bento p-4 sm:p-5 grid grid-cols-1 lg:grid-cols-2 gap-5 origin-top will-change-transform">
          {/* Left Bento 2x2 + Unlock Tile */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="ax-cell p-5 flex flex-col justify-between gap-10 min-h-[228px]">
              <div>
                <div className="flex items-center gap-3 mb-2">
                  <span className="w-10 h-7 rounded-md bg-[#4026ec] relative flex items-center justify-center">
                    <span className="w-0 h-0 border-y-[6px] border-y-transparent border-l-[10px] border-l-white ml-0.5" />
                  </span>
                  <b className="ax-display ax-stat-num text-4xl sm:text-[2.6rem] font-normal leading-none">
                    04
                  </b>
                </div>
                <p className="text-sm text-white/75">Coordinated roles</p>
              </div>
              <p className="text-sm sm:text-base text-white/90 leading-relaxed">
                Chief of Staff, Research, Product Strategy, and Growth Marketing working as one.
              </p>
            </div>

            <div className="ax-cell p-5 flex flex-col justify-between gap-10 min-h-[228px]">
              <div>
                <div className="flex items-center gap-3 mb-2">
                  <span
                    className="w-8 h-8 bg-[#c9c6ff] inline-block"
                    style={{
                      clipPath:
                        'polygon(50% 0,63% 34%,100% 36%,71% 59%,81% 95%,50% 74%,19% 95%,29% 59%,0 36%,37% 34%)',
                    }}
                  />
                  <b className="ax-display ax-stat-num text-4xl sm:text-[2.6rem] font-normal leading-none">
                    01
                  </b>
                </div>
                <p className="text-sm text-white/75">Shared Company Brain</p>
              </div>
              <p className="text-sm sm:text-base text-white/90 leading-relaxed">
                One home for your voice, offers, notes, and decisions—never start from zero again.
              </p>
            </div>

            <Link
              href="/app"
              className="ax-cell sm:col-span-2 p-6 min-h-[228px] flex flex-col justify-center gap-3 group"
            >
              <div className="ax-display uppercase text-2xl sm:text-[2.05rem] leading-[1.15] tracking-[-0.02em] text-white flex flex-wrap items-center gap-3">
                <span>Delegate</span>
                <span className="inline-flex items-center pr-2" aria-hidden="true">
                  <span className="w-7 h-7 rounded-full bg-[#4026ec] border border-white/80 inline-block -mr-2" />
                  <span className="w-7 h-7 rounded-full bg-[#7a66ff] border border-white/80 inline-block -mr-2" />
                  <span className="w-7 h-7 rounded-full bg-[#2a1a9e] border border-white/80 inline-block -mr-2" />
                  <span className="w-7 h-7 rounded-full bg-[#9d92ff] border border-white/80 inline-block" />
                </span>
                <span>Your</span>
                <span className="inline-flex items-center justify-center w-24 h-8 rounded-full border border-[#7a66ff] group-hover:bg-[#4026ec] transition-colors text-xl">
                  <span className="transition-transform duration-300 group-hover:translate-x-3">
                    →
                  </span>
                </span>
              </div>
              <p className="ax-display uppercase text-2xl sm:text-[2.05rem] leading-[1.15] tracking-[-0.02em] text-white">
                First Full Launch Plan In One Command!
              </p>
            </Link>
          </div>

          {/* Right Tall Live 3D WebGL Showreel Card (Exact AXROK .media style!) */}
          <div className="ax-cell min-h-[476px] relative isolate bg-[radial-gradient(circle_at_60%_40%,#2c1aa8,#08061f_62%,#000)]">
            <BentoShowreelCanvas />
            <p className="ax-display text-3xl sm:text-[2.55rem] leading-[1.04] tracking-[-0.02em] text-white absolute top-5 left-6 z-20 pointer-events-none">
              Start
              <br />
              Shipping
            </p>
            <div className="absolute bottom-5 left-5 z-20">
              <RingButton href="/signup">Create Your Workspace</RingButton>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          3. SCROLL-VELOCITY ACCELERATED MARQUEE STRIP
          ===================================================================== */}
      <div className="pt-24 pb-14" aria-hidden="true">
        <VelocityMarquee duration={30} fadeSides={false}>
          {MARQUEE_SKILLS.map((skill, idx) => (
            <span
              key={skill}
              className="ax-display whitespace-nowrap text-white/45 hover:text-white transition-colors text-2xl sm:text-[1.7rem] font-semibold mr-20 sm:mr-28 inline-flex items-center gap-3"
            >
              <span
                className={
                  idx % 4 === 0
                    ? 'w-5 h-5 rounded-full border-[3px] border-current'
                    : idx % 4 === 1
                      ? 'w-4 h-4 rotate-45 border-[3px] border-current rounded-[3px]'
                      : idx % 4 === 2
                        ? 'w-5 h-5 border-[3px] border-current rounded-t-full rounded-bl-full'
                        : 'w-5 h-5 bg-current [clip-path:polygon(50%_0,100%_100%,0_100%)]'
                }
              />
              {skill}
            </span>
          ))}
        </VelocityMarquee>
      </div>

      {/* =====================================================================
          4. DRAGGABLE + SCROLL-SCRUBBED 3D POSTER RAIL ("HOW IT WORKS")
          ===================================================================== */}
      <section className="py-20">
        <SectionHead
          tag="How It Works"
          title="How You Move From Raw Idea To Finished Work Without Chaos!"
          subtitle="Drag the rail or scroll through—every stage builds on shared memory and hands clean context to the next specialist."
        />
        <DraggableImpactRail cards={IMPACT_CARDS} />
      </section>

      {/* =====================================================================
          5. DUAL COUNTER-SCROLLING WORKFLOW SCENARIOS
          ===================================================================== */}
      <section className="py-16">
        <SectionHead
          tag="Real Agency Scenarios"
          title="Objectives Founders Delegate Every Single Week"
          subtitle="Sample commands you can run immediately inside your Command Center."
        />

        <div className="space-y-6">
          <VelocityMarquee duration={38} reverse={false}>
            {SCENARIO_ROW_A.map((item) => (
              <article
                key={item.who}
                className="w-[310px] sm:w-[420px] shrink-0 mr-8 rounded-xl border border-white/15 bg-gradient-to-b from-[#08050f] to-[#110a26] p-6 transition-all duration-300 hover:-translate-y-2 hover:shadow-[0_24px_50px_-24px_rgba(64,38,236,0.9)]"
              >
                <div className="flex items-center gap-3.5 pb-4 border-b border-[#c9c6ff]/15">
                  <div className="w-12 h-12 rounded-full bg-[radial-gradient(circle_at_50%_38%,#c9c6ff_0_18%,transparent_19%),radial-gradient(ellipse_at_50%_98%,#c9c6ff_0_34%,transparent_35%),#2a1a9e] shrink-0" />
                  <div className="min-w-0">
                    <h3 className="text-sm font-semibold text-white truncate">{item.who}</h3>
                    <p className="text-xs text-white/60 truncate">{item.role}</p>
                  </div>
                  <span className="ml-auto px-2.5 py-0.5 rounded-full border border-dashed border-[#c9c6ff] text-[#c9c6ff] text-[11px] font-bold uppercase tracking-wider">
                    {item.badge}
                  </span>
                </div>
                <p className="mt-4 text-sm text-white/85 leading-relaxed">&ldquo;{item.quote}&rdquo;</p>
              </article>
            ))}
          </VelocityMarquee>

          <VelocityMarquee duration={38} reverse={true}>
            {SCENARIO_ROW_B.map((item) => (
              <article
                key={item.who}
                className="w-[310px] sm:w-[420px] shrink-0 mr-8 rounded-xl border border-white/15 bg-gradient-to-b from-[#08050f] to-[#110a26] p-6 transition-all duration-300 hover:-translate-y-2 hover:shadow-[0_24px_50px_-24px_rgba(64,38,236,0.9)]"
              >
                <div className="flex items-center gap-3.5 pb-4 border-b border-[#c9c6ff]/15">
                  <div className="w-12 h-12 rounded-full bg-[radial-gradient(circle_at_50%_38%,#c9c6ff_0_18%,transparent_19%),radial-gradient(ellipse_at_50%_98%,#c9c6ff_0_34%,transparent_35%),#4026ec] shrink-0" />
                  <div className="min-w-0">
                    <h3 className="text-sm font-semibold text-white truncate">{item.who}</h3>
                    <p className="text-xs text-white/60 truncate">{item.role}</p>
                  </div>
                  <span className="ml-auto px-2.5 py-0.5 rounded-full border border-dashed border-[#c9c6ff] text-[#c9c6ff] text-[11px] font-bold uppercase tracking-wider">
                    {item.badge}
                  </span>
                </div>
                <p className="mt-4 text-sm text-white/85 leading-relaxed">&ldquo;{item.quote}&rdquo;</p>
              </article>
            ))}
          </VelocityMarquee>
        </div>
      </section>

      {/* =====================================================================
          6. LAVENDER-PAPER ISLAND (#f3f2ff) — 3D STUDIO MOSAIC
          ===================================================================== */}
      <section className="px-3 sm:px-6 mt-14">
        <div className="max-w-[1420px] mx-auto ax-paper-island py-20 px-4 sm:px-10">
          <SectionHead
            light
            tag="The Workforce"
            title="They Plan. They Research. They Craft. You Direct."
            subtitle="AGENCY OS brings four disciplined specialist roles and a living Company Brain under one roof—so small teams can execute with the poise of a twenty-person studio."
          />

          <div className="flex justify-center mb-12" data-reveal="true">
            <RingButton href="/about">Read Our Vision</RingButton>
          </div>

          {/* 3D Rendered Asymmetric Mosaic Grid */}
          <div className="max-w-[1320px] mx-auto grid grid-cols-1 md:grid-cols-12 md:grid-rows-[290px_290px_270px] gap-4">
            {/* Area A: Tall Left (4 cols, 2 rows) */}
            <Link
              href="/how-it-works"
              data-reveal="true"
              className="group md:col-span-4 md:row-span-2 relative rounded-xl overflow-hidden min-h-[300px]"
            >
              <Poster3D art="cursor" tone="violet" aspect={0.62} />
              <div className="absolute top-4 right-4 z-10">
                <RoundArrow />
              </div>
              <span className="ax-impact-info absolute inset-x-0 bottom-0 z-10 pt-16 pb-5 px-5 bg-gradient-to-t from-[#4026ec] to-transparent flex flex-col gap-1 text-white">
                <strong className="text-lg font-bold">Chief Of Staff</strong>
                <span className="text-xs text-white/90">
                  Turns one founder objective into an ordered, non-redundant team plan.
                </span>
              </span>
            </Link>

            {/* Area B: Top Center Wide (5 cols, 1 row) */}
            <Link
              href="/how-it-works"
              data-reveal="true"
              className="group md:col-span-5 relative rounded-xl overflow-hidden min-h-[240px]"
            >
              <Poster3D art="timeline" tone="dark" aspect={1.65} />
              <div className="absolute top-4 right-4 z-10">
                <RoundArrow />
              </div>
              <span className="ax-impact-info absolute inset-x-0 bottom-0 z-10 pt-16 pb-5 px-5 bg-gradient-to-t from-[#4026ec] to-transparent flex flex-col gap-1 text-white">
                <strong className="text-lg font-bold">Product &amp; Strategy Lead</strong>
                <span className="text-xs text-white/90">
                  Shapes service tiers, product requirements, roadmaps, and execution tasks.
                </span>
              </span>
            </Link>

            {/* Area C: Top Right Light Sculpture (3 cols, 1 row) */}
            <Link
              href="/how-it-works"
              data-reveal="true"
              className="group md:col-span-3 relative rounded-xl overflow-hidden min-h-[240px]"
            >
              <Poster3D art="shield" tone="light" aspect={1.05} />
              <div className="absolute top-4 right-4 z-10">
                <RoundArrow />
              </div>
              <span className="ax-impact-info absolute inset-x-0 bottom-0 z-10 pt-16 pb-5 px-5 bg-gradient-to-t from-[#4026ec] to-transparent flex flex-col gap-1 text-white">
                <strong className="text-lg font-bold">Approval Center</strong>
                <span className="text-xs text-white/90">
                  Pause and review every outward draft before it goes live.
                </span>
              </span>
            </Link>

            {/* Area D: Center Blueprint Stat Tile (3 cols, 1 row) */}
            <div
              data-reveal="true"
              className="md:col-span-3 rounded-xl ax-stat-grid-tile p-6 flex flex-col justify-center text-white min-h-[220px]"
            >
              <strong className="ax-display text-6xl font-normal leading-none">10+</strong>
              <b className="ax-display text-2xl font-normal mt-1">Deliverables</b>
              <span className="text-xs uppercase tracking-wider text-white/85 mt-3">
                One Operating System
              </span>
            </div>

            {/* Area E: Center Right Violet Sculpture (2 cols, 1 row) */}
            <Link
              href="/how-it-works"
              data-reveal="true"
              className="group md:col-span-2 relative rounded-xl overflow-hidden min-h-[220px]"
            >
              <Poster3D art="design" tone="violet" aspect={0.85} />
              <div className="absolute top-4 right-4 z-10">
                <RoundArrow />
              </div>
              <span className="ax-impact-info absolute inset-x-0 bottom-0 z-10 pt-14 pb-4 px-4 bg-gradient-to-t from-[#4026ec] to-transparent flex flex-col gap-0.5 text-white">
                <strong className="text-base font-bold">Growth Lead</strong>
                <span className="text-xs text-white/90">Campaigns in your voice.</span>
              </span>
            </Link>

            {/* Area F: Tall Right (3 cols, 2 rows) */}
            <Link
              href="/app/knowledge"
              data-reveal="true"
              className="group md:col-span-3 md:row-span-2 relative rounded-xl overflow-hidden min-h-[300px]"
            >
              <Poster3D art="network" tone="dark" aspect={0.58} />
              <div className="absolute top-4 right-4 z-10">
                <RoundArrow />
              </div>
              <span className="ax-impact-info absolute inset-x-0 bottom-0 z-10 pt-16 pb-5 px-5 bg-gradient-to-t from-[#4026ec] to-transparent flex flex-col gap-1 text-white">
                <strong className="text-lg font-bold">Company Brain</strong>
                <span className="text-xs text-white/90">
                  See how your notes, briefs, and approved decisions connect across work.
                </span>
              </span>
            </Link>

            {/* Area G: Bottom Wide Light Sculpture (9 cols, 1 row) */}
            <Link
              href="/app/deliverables"
              data-reveal="true"
              className="group md:col-span-9 relative rounded-xl overflow-hidden min-h-[240px]"
            >
              <Poster3D art="layers" tone="light" aspect={2.6} />
              <div className="absolute top-4 right-4 z-10">
                <RoundArrow />
              </div>
              <span className="ax-impact-info absolute inset-x-0 bottom-0 z-10 pt-16 pb-5 px-6 bg-gradient-to-t from-[#4026ec] to-transparent flex flex-col gap-1 text-white">
                <strong className="text-lg font-bold">Structured Deliverables Library</strong>
                <span className="text-xs text-white/90">
                  Build research reports, strategies, product specs, and launch calendars one layer
                  at a time—ready to edit, copy, or export.
                </span>
              </span>
            </Link>
          </div>
        </div>
      </section>

      {/* =====================================================================
          7. GLOWING COMPARISON BOX
          ===================================================================== */}
      <section className="py-20 px-4 sm:px-8">
        <SectionHead
          tag="Comparison"
          title="What Sets A Coordinated AI Workspace Apart From Blank Chat"
        />

        <div
          data-reveal="true"
          className="max-w-[1040px] mx-auto rounded-2xl border border-[#c9c6ff]/18 p-4 grid grid-cols-1 lg:grid-cols-[1.06fr_1fr] gap-5"
        >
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
                <li
                  key={point}
                  data-reveal="true"
                  className="flex items-start gap-3 text-sm font-medium text-white"
                >
                  <CheckCircle2 className="w-5 h-5 text-[#c9c6ff] shrink-0 mt-0.5" />
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-2xl bg-[#07070c] border border-[#c9c6ff]/12 p-6 sm:p-8">
            <h3 className="ax-display text-xl font-medium text-white/75 mb-6 min-h-[32px] flex items-center">
              Disconnected Chat Threads
            </h3>
            <ul className="space-y-4">
              {COMPARISON_OTHERS.map((point) => (
                <li
                  key={point}
                  data-reveal="true"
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
          8. FREQUENTLY ASKED QUESTIONS
          ===================================================================== */}
      <section id="faq" className="py-16">
        <SectionHead tag="FAQs" title="Frequently Asked Questions About AGENCY OS" />
        <FAQAccordion items={HOME_FAQS} />
      </section>

      {/* =====================================================================
          9. 3D FLYING-CARD TUNNEL CLOSING SECTION (Exact AXROK .closing!)
          ===================================================================== */}
      <section className="ax-3d-section min-h-[680px] py-28 px-5 grid place-items-center text-center">
        <ClosingTunnelCanvas />
        <div className="absolute inset-0 ax-closing-vignette" aria-hidden="true" />

        <div className="relative z-20 max-w-4xl mx-auto flex flex-col items-center gap-9">
          <h2
            data-reveal="true"
            className="text-3xl sm:text-5xl lg:text-[3.65rem] font-medium tracking-[-0.025em] leading-[1.2] text-white"
          >
            Turn Your Next Founder Vision
            <br />
            Into Finished Work You Direct With
            <br />
            <span className="inline-block mt-2">
              <BoxedWord>AGENCY OS</BoxedWord>
            </span>
          </h2>
          <div data-reveal="true" className="flex flex-wrap items-center justify-center gap-4">
            <RingButton href="/signup">Start Your Workspace</RingButton>
            <Link href="/pricing" className="ax-btn-ghost">
              Explore Plans
            </Link>
          </div>
        </div>
      </section>

      {/* =====================================================================
          10. INTERACTIVE ARC DIAL + 3,600 MORPHING 3D PARTICLES SHOWCASE
          ===================================================================== */}
      <section className="border-t border-[#c9c6ff]/15 bg-[radial-gradient(ellipse_52%_75%_at_30%_45%,rgba(64,38,236,0.22),transparent_70%),#000]">
        <InteractiveVisionShowcase
          chapters={DIAL_CHAPTERS}
          rightSlot={
            <div className="ax-form-card p-6 sm:p-7 space-y-4 text-left">
              <span className="inline-block border border-[#c9c6ff]/20 bg-[#0d0c14] rounded px-2.5 py-1 text-xs font-medium text-[#c9c6ff]">
                For founders &amp; creative agencies
              </span>
              <h3 className="ax-display text-2xl font-bold tracking-tight text-white leading-snug">
                Step inside.
                <span className="block text-[#c9c6ff] font-normal">
                  Your AI workforce is ready.
                </span>
              </h3>
              <p className="text-xs sm:text-sm text-white/68 leading-relaxed">
                Spin the dial to explore how AGENCY OS replaces scattered prompting with shared
                memory and specialist craft—or launch your private workspace right now.
              </p>
              <div className="pt-2 space-y-2.5">
                <Link
                  href="/signup"
                  className="w-full min-h-[46px] rounded-xl bg-white text-[#13141a] font-extrabold text-sm flex items-center justify-center gap-2 hover:-translate-y-0.5 hover:shadow-[0_0_34px_rgba(201,198,255,0.55)] transition-all"
                >
                  Create Free Workspace →
                </Link>
                <Link
                  href="/contact"
                  className="w-full min-h-[44px] rounded-xl border border-[#c9c6ff]/25 text-white font-semibold text-xs flex items-center justify-center hover:border-[#7a66ff] transition-colors"
                >
                  Talk To Us Or Request A Walkthrough
                </Link>
              </div>
            </div>
          }
        />
      </section>
    </MarketingShell>
  );
}
