'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { CheckCircle2, Sparkles } from 'lucide-react';
import { FAQAccordion, type FAQEntry } from './faq-accordion';
import { BoxedWord, CornerTag, RingButton, SectionHead } from './primitives';
import { cn } from '@/lib/utils';

const PRICING_TIERS = [
  {
    name: 'Solo Founder',
    tagline: 'Full open workspace using your own Gemini or OpenAI API keys.',
    monthlyPrice: 0,
    annualPrice: 0,
    priceSuffix: 'forever · BYO API Key',
    ctaLabel: 'Start Free Workspace',
    ctaHref: '/signup',
    featured: false,
    features: [
      '1 isolated organization workspace (Supabase RLS)',
      'All 4 AI roles: CEO, Research, Product & Marketing',
      'Persistent Company Brain (notes, URLs & 5 MB file uploads)',
      'Economical & Quality execution modes',
      'Markdown deliverables editor & .md export',
      'Founder Approval Center for external drafts',
    ],
  },
  {
    name: 'Agency Studio',
    tagline: 'For digital & software agencies managing multiple client initiatives.',
    monthlyPrice: 39,
    annualPrice: 31,
    priceSuffix: 'per workspace / month',
    ctaLabel: 'Launch Agency Studio',
    ctaHref: '/signup',
    featured: true,
    features: [
      'Unlimited client Projects & scoped Company Brain memory',
      'Automatic Gemini ↔ OpenAI ↔ Anthropic quota failover',
      'Custom specialist instructions & per-agent token caps',
      'Hybrid pgvector(768) + full-text semantic retrieval',
      'Team member roles (Owner, Admin, Member) & audit logs',
      'Single-task retry & Realtime execution monitor',
    ],
  },
  {
    name: 'Scale & Enterprise',
    tagline: 'Multi-organization portfolios with dedicated architecture & onboarding.',
    monthlyPrice: 119,
    annualPrice: 95,
    priceSuffix: 'per organization / month',
    ctaLabel: 'Contact Sales & Engineering',
    ctaHref: '/contact',
    featured: false,
    features: [
      'Multiple isolated client organizations with instant switcher',
      'Custom deliverable blueprints & Zod output schemas',
      'Supabase Edge Function workspace health digests',
      'Dedicated onboarding & Company Brain ingestion support',
      'Custom security review & self-hosted Vercel deployment help',
      'Priority engineering support channel',
    ],
  },
];

const MATRIX_ROWS = [
  {
    capability: 'Coordinated AI Roles (CEO, Research, Product, Marketing)',
    solo: 'Included',
    studio: 'Included + Custom Prompts',
    scale: 'Custom Roles & Blueprints',
  },
  {
    capability: 'Company Brain Storage & pgvector Retrieval',
    solo: 'Up to 100 items',
    studio: 'Unlimited items & projects',
    scale: 'Unlimited multi-org',
  },
  {
    capability: 'AI Provider Routing & Automatic Failover',
    solo: 'Primary + 1 Fallback',
    studio: 'Full 3-Provider Chain + Probe',
    scale: 'Custom Model Endpoints',
  },
  {
    capability: 'Deliverables (PRD, SRS, Strategy, Social, Calendar)',
    solo: 'All 10 formats',
    studio: 'All 10 formats + Team Review',
    scale: 'All 10 + Custom Schemas',
  },
  {
    capability: 'Human-in-the-Loop Approval Center',
    solo: 'Included',
    studio: 'Multi-Reviewer Audit Trail',
    scale: 'Role-Enforced Governance',
  },
  {
    capability: 'Supabase Row Level Security (RLS)',
    solo: 'Enforced',
    studio: 'Enforced',
    scale: 'Enforced + Dedicated Tenancy',
  },
];

const PRICING_FAQS: FAQEntry[] = [
  {
    question: 'Do you add a markup on Gemini or OpenAI API token usage?',
    answer:
      'No. AGENCY OS connects directly to your configured server-side GEMINI_API_KEY and OPENAI_API_KEY environment variables with zero token markup. You also control per-agent max_output_tokens and can choose Economical mode (Flash/Mini models) on every run.',
  },
  {
    question: 'Can I test the entire multi-agent workflow on the $0 Solo Founder tier?',
    answer:
      'Yes! The Solo Founder tier gives you the complete working platform—including the CEO Orchestrator, Research, Product, and Marketing agents, Company Brain file uploads, Realtime workflow tracking, and the Approval Center.',
  },
  {
    question: 'Does switching AI providers share API credits automatically?',
    answer:
      'Provider failover is application-level routing: when your primary provider hits a 429 quota or 5xx outage, AGENCY OS automatically routes the persisted task to your secondary configured provider (provided that secondary key has active credits).',
  },
  {
    question: 'Can I self-host AGENCY OS on my own Vercel and Supabase accounts?',
    answer:
      'Absolutely. AGENCY OS ships with complete idempotent SQL migrations (SETUP_ALL.sql), strict RLS policies, and one-click Vercel deployment configuration.',
  },
];

export function PricingClient() {
  const [annual, setAnnual] = useState(true);

  return (
    <>
      {/* Hero */}
      <section className="relative pt-36 pb-16 px-5 text-center ax-inner-aura overflow-hidden">
        <div className="max-w-4xl mx-auto flex flex-col items-center gap-5">
          <CornerTag>Transparent Pricing</CornerTag>
          <h1 className="text-4xl sm:text-6xl font-medium tracking-[-0.03em] leading-[1.12] text-white">
            Start Free. Scale Your <BoxedWord>AI Workforce</BoxedWord> As You Grow
          </h1>
          <p className="text-base sm:text-lg text-white/75 max-w-2xl leading-relaxed">
            Zero markup on your AI provider keys. Built-in token budgets, selective Company Brain
            retrieval, and single-task retries keep your operating costs predictable.
          </p>

          {/* Monthly / Annual Billing Toggle */}
          <div className="mt-4 inline-flex items-center gap-1 p-1 rounded-xl border border-[#c9c6ff]/25 bg-[#0d0c16]">
            <button
              type="button"
              onClick={() => setAnnual(false)}
              className={cn(
                'px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-colors',
                !annual ? 'bg-[#4026ec] text-white' : 'text-white/65 hover:text-white'
              )}
            >
              Monthly Billing
            </button>
            <button
              type="button"
              onClick={() => setAnnual(true)}
              className={cn(
                'px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-colors inline-flex items-center gap-2',
                annual ? 'bg-[#4026ec] text-white' : 'text-white/65 hover:text-white'
              )}
            >
              <span>Annual Billing</span>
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
                        Recommended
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
                      <li key={feat} className="flex items-start gap-2.5 text-xs sm:text-sm text-white/85">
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

      {/* Contrast Lavender-Paper Island: Feature Matrix */}
      <section className="px-3 sm:px-6 my-14">
        <div className="max-w-[1320px] mx-auto ax-paper-island py-16 px-5 sm:px-12">
          <SectionHead
            light
            tag="Plan Breakdown"
            title="Compare Workspace Capabilities Side By Side"
          />

          <div className="max-w-5xl mx-auto overflow-x-auto rounded-2xl border border-[#4026ec]/20 bg-white shadow-sm">
            <table className="w-full text-left border-collapse text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-[#13141a]/10 bg-[#f8f7ff]">
                  <th className="p-4 font-semibold text-[#13141a]">Capability</th>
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
        <SectionHead tag="Pricing FAQs" title="Questions About Plans, Keys & Billing" />
        <FAQAccordion items={PRICING_FAQS} />
      </section>
    </>
  );
}
