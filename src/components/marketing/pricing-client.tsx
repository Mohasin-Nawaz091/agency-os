'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { CheckCircle2, Sparkles } from 'lucide-react';
import { FAQAccordion, type FAQEntry } from './faq-accordion';
import { ClosingTunnelCanvas, HeroWaveCanvas } from './three-scenes';
import { BoxedWord, CornerTag, RingButton, SectionHead } from './primitives';
import { cn } from '@/lib/utils';

const PRICING_TIERS = [
  {
    name: 'Solo Founder',
    tagline: 'Everything you need to run a personal founder workspace with your own AI keys.',
    monthlyPrice: 0,
    annualPrice: 0,
    priceSuffix: 'forever · bring your own key',
    ctaLabel: 'Start Free Workspace',
    ctaHref: '/signup',
    featured: false,
    features: [
      '1 private organization workspace',
      'All 4 roles: Chief of Staff, Research, Product & Marketing',
      'Living Company Brain (identity, notes, links & reference files)',
      'Economical & Quality execution modes',
      'Editable deliverables library with one-click export',
      'Founder Approval Center for outward drafts',
    ],
  },
  {
    name: 'Agency Studio',
    tagline: 'For growing digital and creative agencies managing multiple client retainers.',
    monthlyPrice: 39,
    annualPrice: 31,
    priceSuffix: 'per workspace / month',
    ctaLabel: 'Launch Agency Studio',
    ctaHref: '/signup',
    featured: true,
    features: [
      'Unlimited client Projects & dedicated project memory',
      'Automatic backup AI model failover so launches never stall',
      'Custom instructions & voice tuning for every specialist agent',
      'Deep semantic memory recall across your entire library',
      'Team member roles (Owner, Admin, Member) & sign-off history',
      'Single-step retry & live real-time progress stream',
    ],
  },
  {
    name: 'Scale & Enterprise',
    tagline: 'Multi-agency portfolios and studios needing tailored deliverable workflows.',
    monthlyPrice: 119,
    annualPrice: 95,
    priceSuffix: 'per organization / month',
    ctaLabel: 'Talk To Our Team',
    ctaHref: '/contact',
    featured: false,
    features: [
      'Multiple isolated client organizations with instant workspace switcher',
      'Custom deliverable formats tailored to your studio’s playbooks',
      'Executive workspace activity & digest summaries',
      'Guided onboarding & historical agency knowledge import',
      'Private cloud or dedicated team deployment guidance',
      'Priority direct engineering & workflow support',
    ],
  },
];

const MATRIX_ROWS = [
  {
    capability: 'Specialist AI Team (Chief of Staff, Research, Product, Growth)',
    solo: 'Included',
    studio: 'Included + Custom Instructions',
    scale: 'Custom Studio Playbooks',
  },
  {
    capability: 'Compounding Company Brain & Reference Uploads',
    solo: 'Up to 100 memory items',
    studio: 'Unlimited items & client projects',
    scale: 'Unlimited multi-organization',
  },
  {
    capability: 'Uninterrupted Backup Model Failover',
    solo: 'Primary + 1 Backup',
    studio: 'Full Multi-Model Backup Chain',
    scale: 'Custom Enterprise Routing',
  },
  {
    capability: 'Deliverables (Reports, Strategies, Specs, Campaigns, Calendars)',
    solo: 'All 10 formats',
    studio: 'All 10 formats + Team Editing',
    scale: 'All 10 + Custom Templates',
  },
  {
    capability: 'Founder Approval Center & Sign-Off Trail',
    solo: 'Included',
    studio: 'Multi-Reviewer Sign-Off Log',
    scale: 'Role-Based Studio Governance',
  },
  {
    capability: 'Private Workspace Separation',
    solo: 'Strictly Isolated',
    studio: 'Strictly Isolated',
    scale: 'Dedicated Multi-Org Tenancy',
  },
];

const PRICING_FAQS: FAQEntry[] = [
  {
    question: 'Do you charge a markup on our AI model usage?',
    answer:
      'Never. You connect your own AI provider keys directly with zero token markup—and you can choose Economical mode for everyday drafts or Quality mode when crafting flagship strategies.',
  },
  {
    question: 'Can I experience the full multi-agent workflow on the free Solo Founder plan?',
    answer:
      'Yes. The Solo Founder plan unlocks all four coordinated AI roles, the persistent Company Brain, live workflow tracking, deliverable editing/export, and the Approval Center.',
  },
  {
    question: 'How does AGENCY OS keep our AI costs low as our library grows?',
    answer:
      'Instead of resending every file in your workspace on every task, AGENCY OS retrieves only the handful of memory snippets relevant to each specialist’s assignment—and never reruns completed steps if you retry a later task.',
  },
  {
    question: 'Can we switch plans or add client organizations later?',
    answer:
      'Yes. You can start with a single workspace in under a minute and expand into multiple client projects or separate client organizations whenever your studio grows.',
  },
];

export function PricingClient() {
  const [annual, setAnnual] = useState(true);

  return (
    <>
      {/* 3D Inner Hero */}
      <section className="ax-3d-section min-h-[640px] pt-36 pb-20 px-5 flex items-center justify-center text-center">
        <div className="absolute inset-0 ax-inner-aura z-0" aria-hidden="true" />
        <HeroWaveCanvas variant="pricing" />
        <div className="absolute inset-0 ax-hero-lines opacity-70 z-[1]" aria-hidden="true" />
        <div
          className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-b from-transparent to-black z-[2] pointer-events-none"
          aria-hidden="true"
        />
        <div className="ax-hero-text-shield" aria-hidden="true" />

        <div className="relative z-20 max-w-4xl mx-auto flex flex-col items-center gap-5">
          <div data-reveal="true">
            <CornerTag>Simple Pricing</CornerTag>
          </div>
          <h1 className="text-4xl sm:text-6xl font-medium tracking-[-0.03em] leading-[1.12] text-white">
            Start Free. Scale Your <BoxedWord>AI Studio</BoxedWord> With Clarity
          </h1>
          <p
            data-reveal="true"
            className="text-base sm:text-lg text-white/75 max-w-2xl leading-relaxed"
          >
            Zero markup on model usage. Selective memory recall and single-step retries keep your
            workspace fast, focused, and cost-conscious.
          </p>

          <div
            data-reveal="true"
            className="mt-4 inline-flex items-center gap-1 p-1 rounded-xl border border-[#c9c6ff]/25 bg-[#0d0c16]"
          >
            <button
              type="button"
              onClick={() => setAnnual(false)}
              className={cn(
                'px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-colors',
                !annual ? 'bg-[#4026ec] text-white' : 'text-white/65 hover:text-white'
              )}
            >
              Monthly
            </button>
            <button
              type="button"
              onClick={() => setAnnual(true)}
              className={cn(
                'px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-colors inline-flex items-center gap-2',
                annual ? 'bg-[#4026ec] text-white' : 'text-white/65 hover:text-white'
              )}
            >
              <span>Annual</span>
              <span className="px-2 py-0.5 rounded-full bg-white/15 text-[#c9c6ff] text-[10px] font-bold uppercase">
                Save 20%
              </span>
            </button>
          </div>
        </div>
      </section>

      {/* 3 Pricing Cards */}
      <section className="py-10 px-5 sm:px-10 max-w-[1260px] mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
          {PRICING_TIERS.map((tier) => {
            const price = annual ? tier.annualPrice : tier.monthlyPrice;
            return (
              <div
                key={tier.name}
                data-reveal="true"
                className={cn(
                  'rounded-2xl p-7 flex flex-col justify-between gap-8',
                  tier.featured
                    ? 'ax-compare-ours relative'
                    : 'ax-cell border border-[#c9c6ff]/18'
                )}
              >
                <div className="space-y-5">
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="text-xl font-semibold text-white">{tier.name}</h2>
                    {tier.featured && (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#4026ec] border border-[#7a66ff] text-[11px] font-bold text-white">
                        <Sparkles className="w-3 h-3 text-[#c9c6ff]" />
                        Most Popular
                      </span>
                    )}
                  </div>

                  <p className="text-xs sm:text-sm text-white/68 min-h-[40px] leading-relaxed">
                    {tier.tagline}
                  </p>

                  <div className="pt-2 pb-4 border-b border-[#c9c6ff]/15">
                    <div className="flex items-baseline gap-1.5">
                      <span className="ax-display text-4xl sm:text-5xl font-medium text-white">
                        ${price}
                      </span>
                      <span className="text-xs text-white/60">{tier.priceSuffix}</span>
                    </div>
                  </div>

                  <ul className="space-y-3">
                    {tier.features.map((feat) => (
                      <li
                        key={feat}
                        className="flex items-start gap-2.5 text-xs sm:text-sm text-white/85"
                      >
                        <CheckCircle2 className="w-4 h-4 text-[#c9c6ff] shrink-0 mt-0.5" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div>
                  {tier.featured ? (
                    <RingButton href={tier.ctaHref} className="w-full [&>.ax-btn]:w-full">
                      {tier.ctaLabel}
                    </RingButton>
                  ) : (
                    <Link href={tier.ctaHref} className="ax-btn-ghost w-full">
                      {tier.ctaLabel} →
                    </Link>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Lavender-Paper Island: Feature Comparison */}
      <section className="px-3 sm:px-6 my-14">
        <div className="max-w-[1320px] mx-auto ax-paper-island py-16 px-5 sm:px-12">
          <SectionHead
            light
            tag="Compare Plans"
            title="Choose The Right Rhythm For Your Team"
          />

          <div
            data-reveal="true"
            className="max-w-5xl mx-auto overflow-x-auto rounded-2xl border border-[#4026ec]/20 bg-white shadow-sm"
          >
            <table className="w-full text-left border-collapse text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-[#13141a]/10 bg-[#f8f7ff]">
                  <th className="p-4 font-semibold text-[#13141a]">Workspace Capability</th>
                  <th className="p-4 font-semibold text-[#13141a]">Solo Founder</th>
                  <th className="p-4 font-semibold text-[#4026ec]">Agency Studio</th>
                  <th className="p-4 font-semibold text-[#13141a]">Scale &amp; Enterprise</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#13141a]/10">
                {MATRIX_ROWS.map((row) => (
                  <tr key={row.capability}>
                    <td className="p-4 font-medium text-[#13141a]">{row.capability}</td>
                    <td className="p-4 text-[#4b4d61]">{row.solo}</td>
                    <td className="p-4 font-semibold text-[#4026ec] bg-[#4026ec]/[0.03]">
                      {row.studio}
                    </td>
                    <td className="p-4 text-[#4b4d61]">{row.scale}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Pricing FAQs */}
      <section className="py-16">
        <SectionHead tag="Pricing FAQs" title="Common Questions About Plans & Usage" />
        <FAQAccordion items={PRICING_FAQS} />
      </section>

      {/* 3D Closing Tunnel CTA */}
      <section className="ax-3d-section min-h-[540px] py-24 px-5 grid place-items-center text-center">
        <ClosingTunnelCanvas />
        <div className="absolute inset-0 ax-closing-vignette" aria-hidden="true" />
        <div className="relative z-20 max-w-3xl mx-auto flex flex-col items-center gap-7">
          <h2
            data-reveal="true"
            className="text-3xl sm:text-5xl font-medium tracking-[-0.025em] leading-[1.18] text-white"
          >
            Start Free Today Inside <BoxedWord>AGENCY OS</BoxedWord>
          </h2>
          <div data-reveal="true">
            <RingButton href="/signup">Create Free Workspace</RingButton>
          </div>
        </div>
      </section>
    </>
  );
}
