import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import {
  Compass,
  Eye,
  Feather,
  Flame,
  HeartHandshake,
  ShieldCheck,
} from 'lucide-react';
import { MarketingShell } from '@/components/marketing/marketing-shell';
import {
  ClosingTunnelCanvas,
  HeroWaveCanvas,
  Poster3D,
} from '@/components/marketing/three-scenes';
import {
  InteractiveVisionShowcase,
  type DialStoryChapter,
} from '@/components/marketing/motion-engine';
import {
  BoxedWord,
  CornerTag,
  RingButton,
  SectionHead,
} from '@/components/marketing/primitives';

export const metadata: Metadata = {
  title: 'About & Vision',
  description:
    'The founder vision behind AGENCY OS: why small teams deserve one calm, compounding Company Brain and a coordinated AI workforce under human direction.',
};

const VISION_PILLARS = [
  {
    icon: Compass,
    title: 'Memory Should Compound, Never Evaporate',
    description:
      'Every campaign you run, positioning choice you refine, and client brief you write should make your workspace wiser tomorrow—never vanish into yesterday’s closed tab.',
  },
  {
    icon: Feather,
    title: 'Specialists Outperform Generalists',
    description:
      'Great studios do not ask one person to conduct market research, shape product specs, and write launch copy in a single breath. Focused minds produce sharper craft.',
  },
  {
    icon: Eye,
    title: 'Honest Clarity Over Confident Guesswork',
    description:
      'We believe tools should tell you what they actually know from your company truth—and openly highlight assumptions and unknowns you still need to test with real customers.',
  },
  {
    icon: ShieldCheck,
    title: 'The Founder Always Holds The Pen',
    description:
      'AI should clear away repetitive coordination, blank-page friction, and scattered drafting—while every strategic call and public word waits for your sign-off.',
  },
  {
    icon: Flame,
    title: 'Calm Momentum Under Pressure',
    description:
      'Launch weeks are intense enough. Your workspace saves finished work at every step and keeps moving smoothly even when an external model is busy.',
  },
  {
    icon: HeartHandshake,
    title: 'Built For Independent Builders',
    description:
      'Whether you are a solo founder or a ten-person digital agency, you deserve the operational leverage and creative rhythm of a world-class studio.',
  },
];

const STORY_CHAPTERS: DialStoryChapter[] = [
  {
    step: 'Spark',
    label: 'Why We Started',
    text: 'We watched brilliant founders spend more time re-briefing tools than serving clients.',
    shape: 'shapes',
  },
  {
    step: 'Truth',
    label: 'One Shared Brain',
    text: 'When a team shares one living memory, every new project begins ten steps ahead.',
    shape: 'network',
  },
  {
    step: 'Rhythm',
    label: 'Coordinated Flow',
    text: 'Research informs Strategy, and Strategy informs Storytelling—in natural order.',
    shape: 'tracks',
  },
  {
    step: 'Craft',
    label: 'Work You Can Show',
    text: 'The goal is never a clever chat reply; the goal is a finished brief ready to ship.',
    shape: 'layers',
  },
  {
    step: 'Trust',
    label: 'Human Direction',
    text: 'Taste, judgment, and accountability belong to the founder—always.',
    shape: 'shield',
  },
];

export default function AboutPage() {
  return (
    <MarketingShell>
      {/* Inner 3D Hero */}
      <section className="ax-3d-section min-h-[660px] pt-36 pb-24 px-5 flex items-center justify-center text-center">
        <div className="absolute inset-0 ax-inner-aura z-0" aria-hidden="true" />
        <HeroWaveCanvas variant="vision" />
        <div className="absolute inset-0 ax-hero-lines opacity-70 z-[1]" aria-hidden="true" />
        <div
          className="absolute inset-x-0 bottom-0 h-36 bg-gradient-to-b from-transparent to-black z-[2] pointer-events-none"
          aria-hidden="true"
        />
        <div className="ax-hero-text-shield" aria-hidden="true" />

        <div className="relative z-20 max-w-4xl mx-auto flex flex-col items-center gap-5">
          <div data-reveal="true">
            <CornerTag>Our Vision</CornerTag>
          </div>
          <h1 className="text-4xl sm:text-6xl lg:text-[4.1rem] font-medium tracking-[-0.03em] leading-[1.12] text-white">
            Give Every Ambitious Team The Leverage Of A <BoxedWord>Coordinated Studio</BoxedWord>
          </h1>
          <p
            data-reveal="true"
            className="text-base sm:text-lg text-white/75 max-w-2xl leading-relaxed"
          >
            AGENCY OS began with a simple conviction: founders didn&apos;t start companies to copy
            and paste context between ten tabs. They started to build meaningful work—with clarity,
            speed, and unmistakable taste.
          </p>
        </div>
      </section>

      {/* Founder Vision Manifesto Bento */}
      <section className="py-12 px-5 sm:px-10 max-w-[1140px] mx-auto">
        <div
          data-reveal="true"
          className="ax-bento p-7 sm:p-11 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center"
        >
          <div className="lg:col-span-7 space-y-5">
            <CornerTag>The Founder&apos;s Thesis</CornerTag>
            <h2
              data-split="true"
              className="text-2xl sm:text-3xl font-medium text-white tracking-tight leading-snug"
            >
              Small Teams Don&apos;t Lack Ideas—They Drown In Fragmented Context
            </h2>
            <p className="text-sm sm:text-base text-white/75 leading-relaxed">
              Walk inside almost any growing startup or digital agency and you see the same quiet
              tax: every new launch, client pitch, or product sprint starts by hunting down old
              notes, rewriting what the company stands for, and prompting blank chat windows that
              forget everything the moment you close them.
            </p>
            <p className="text-sm sm:text-base text-white/75 leading-relaxed">
              Our vision for <strong className="text-white">AGENCY OS</strong> is the opposite of
              chat noise. We imagined one calm operating home where your brand voice, offers,
              market lessons, and approved decisions live permanently—and where specialized AI
              colleagues collaborate in sequence to hand you thoughtful, structured deliverables
              you can stand behind.
            </p>
          </div>

          <div className="lg:col-span-5 grid grid-cols-2 gap-3.5">
            <div className="col-span-2 rounded-xl overflow-hidden h-48 relative border border-[#c9c6ff]/20 group">
              <Poster3D art="network" tone="violet" aspect={1.9} />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent flex items-end p-4">
                <span className="text-xs font-semibold text-white">
                  One compounding Company Brain across every launch
                </span>
              </div>
            </div>
            <div className="ax-cell p-5 text-center space-y-1">
              <b className="ax-display ax-stat-num text-3xl sm:text-4xl font-normal block">01</b>
              <p className="text-xs text-white/70 font-medium">Shared Memory</p>
            </div>
            <div className="ax-cell p-5 text-center space-y-1">
              <b className="ax-display ax-stat-num text-3xl sm:text-4xl font-normal block">100%</b>
              <p className="text-xs text-white/70 font-medium">Founder Control</p>
            </div>
          </div>
        </div>
      </section>

      {/* Contrast Lavender-Paper Island: The 6 Beliefs Behind AGENCY OS (Zero Tech Stack Jargon!) */}
      <section className="px-3 sm:px-6 my-14">
        <div className="max-w-[1360px] mx-auto ax-paper-island py-20 px-5 sm:px-12">
          <SectionHead
            light
            tag="What We Believe"
            title="Six Principles Guiding How AGENCY OS Works Every Day"
            subtitle="We designed AGENCY OS around how real creative directors, strategists, and founders actually think and ship."
          />

          <div className="max-w-5xl mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {VISION_PILLARS.map((pillar) => {
              const Icon = pillar.icon;
              return (
                <div
                  key={pillar.title}
                  data-reveal="true"
                  className="rounded-2xl bg-white border border-[#4026ec]/15 p-6 space-y-3 shadow-sm transition-transform duration-300 hover:-translate-y-1"
                >
                  <div className="w-10 h-10 rounded-xl bg-[#4026ec]/10 text-[#4026ec] flex items-center justify-center">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="text-base font-semibold text-[#13141a] leading-snug">
                    {pillar.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-[#4b4d61] leading-relaxed">
                    {pillar.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Interactive 3D Particle Morphing Vision Dial */}
      <section className="py-10">
        <SectionHead
          tag="The Philosophy In Motion"
          title="Five Chapters From Blank Chat To Directed Studio Work"
          subtitle="Drag or click the arc dial to watch the 3D particle sculpture morph across each chapter of our vision."
        />
        <InteractiveVisionShowcase
          chapters={STORY_CHAPTERS}
          rightSlot={
            <div className="ax-cell p-7 space-y-4">
              <CornerTag>Who We Build For</CornerTag>
              <h3 className="text-xl sm:text-2xl font-medium text-white leading-snug">
                Made For Founders, Digital Agencies &amp; Creative Operators
              </h3>
              <p className="text-xs sm:text-sm text-white/70 leading-relaxed">
                We don&apos;t promise to replace human taste or run your company on autopilot. We
                give you a tireless, well-briefed team of specialist minds so you can spend your
                best hours on strategy, relationships, and craft.
              </p>
              <div className="pt-2 flex flex-wrap gap-3">
                <RingButton href="/signup">Start Your Workspace</RingButton>
                <Link href="/contact" className="ax-btn-ghost text-xs">
                  Say Hello
                </Link>
              </div>
            </div>
          }
        />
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
            Experience Calm, Coordinated Work Inside <BoxedWord>AGENCY OS</BoxedWord>
          </h2>
          <div data-reveal="true">
            <RingButton href="/app">Open Command Center</RingButton>
          </div>
        </div>
      </section>
    </MarketingShell>
  );
}
