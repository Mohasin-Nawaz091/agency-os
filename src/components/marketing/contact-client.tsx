'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ArrowRight, CheckCircle2, Loader2 } from 'lucide-react';
import { HeroWaveCanvas } from './three-scenes';
import { InteractiveVisionShowcase, type DialStoryChapter } from './motion-engine';
import { BoxedWord, CornerTag } from './primitives';

const ROLE_OPTIONS = ['Founder', 'Agency', 'Studio'] as const;
const TOPIC_OPTIONS = ['Demo', 'Custom Agents', 'Enterprise'] as const;

const CONTACT_DIAL_CHAPTERS: DialStoryChapter[] = [
  {
    step: '01',
    label: 'Solo Founders',
    text: 'Turn a weekend launch idea into research, offer tiers, and a seven-day campaign.',
    shape: 'shapes',
  },
  {
    step: '02',
    label: 'Digital Agencies',
    text: 'Keep every client’s brand voice and positioning sharp without repeating briefs.',
    shape: 'network',
  },
  {
    step: '03',
    label: 'Product Studios',
    text: 'Move from client discovery notes straight into structured requirements and tasks.',
    shape: 'tracks',
  },
  {
    step: '04',
    label: 'Growth Teams',
    text: 'Draft calendars and launch series grounded in real strategy—always human-approved.',
    shape: 'layers',
  },
  {
    step: '05',
    label: 'Your Studio',
    text: 'Tell us what you are building and let’s tailor AGENCY OS around your workflow.',
    shape: 'shield',
  },
];

export function ContactClient() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [organization, setOrganization] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [role, setRole] = useState<(typeof ROLE_OPTIONS)[number]>('Agency');
  const [topic, setTopic] = useState<(typeof TOPIC_OPTIONS)[number]>('Demo');
  const [message, setMessage] = useState('');
  const [websiteTrap, setWebsiteTrap] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmation, setConfirmation] = useState<{
    referenceId: string;
    summary: string;
  } | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          email,
          organization,
          whatsapp,
          role,
          topic,
          message,
          website: websiteTrap,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Unable to submit inquiry');
      }

      setConfirmation({
        referenceId: data.referenceId,
        summary: data.summary,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unexpected submission error');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="pb-16 bg-[radial-gradient(ellipse_52%_75%_at_30%_45%,rgba(64,38,236,0.22),transparent_70%),radial-gradient(circle_at_80%_12%,rgba(64,38,236,0.14),transparent_40%),#000]">
      {/* 3D Top Hero */}
      <section className="ax-3d-section min-h-[500px] pt-36 pb-14 px-5 flex items-center justify-center text-center">
        <div className="absolute inset-0 ax-inner-aura z-0" aria-hidden="true" />
        <HeroWaveCanvas variant="contact" />
        <div className="absolute inset-0 ax-hero-lines opacity-70 z-[1]" aria-hidden="true" />
        <div
          className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-b from-transparent to-black z-[2] pointer-events-none"
          aria-hidden="true"
        />
        <div className="ax-hero-text-shield" aria-hidden="true" />

        <div className="relative z-20 max-w-3xl mx-auto flex flex-col items-center gap-4">
          <CornerTag>Contact &amp; Walkthroughs</CornerTag>
          <h1 className="text-4xl sm:text-6xl font-medium tracking-[-0.03em] leading-[1.12] text-white">
            Bring Calm, Coordinated Work To <BoxedWord>Your Team</BoxedWord>
          </h1>
          <p className="text-sm sm:text-base text-white/75 max-w-xl leading-relaxed">
            Spin the dial below to explore how different teams run on AGENCY OS—or leave your
            details and we&apos;ll help shape your workspace.
          </p>
        </div>
      </section>

      {/* Exact AXROK 3-Column Waitlist/Contact Layout: 3D Morphing Particles + Curved SVG Dial + Form Card! */}
      <InteractiveVisionShowcase
        chapters={CONTACT_DIAL_CHAPTERS}
        rightSlot={
          <div>
            {confirmation ? (
              <div className="ax-form-card p-7 space-y-4 text-left">
                <div className="w-11 h-11 rounded-full bg-emerald-500/20 border border-emerald-400/40 flex items-center justify-center text-emerald-300">
                  <CheckCircle2 className="w-6 h-6" />
                </div>
                <h2 className="text-xl font-semibold text-white">Message Received</h2>
                <p className="text-sm text-white/75 leading-relaxed">{confirmation.summary}</p>
                <div className="p-3 rounded-lg bg-[#141320] border border-[#c9c6ff]/20 text-xs font-mono text-[#c9c6ff]">
                  Reference: {confirmation.referenceId}
                </div>
                <div className="pt-2 flex flex-wrap gap-3">
                  <Link
                    href="/app"
                    className="px-4 py-2.5 rounded-lg bg-white text-[#13141a] text-xs font-extrabold hover:bg-[#f3f2ff] transition-colors"
                  >
                    Open Command Center →
                  </Link>
                  <button
                    type="button"
                    onClick={() => {
                      setConfirmation(null);
                      setMessage('');
                    }}
                    className="px-4 py-2.5 rounded-lg border border-[#c9c6ff]/25 text-xs font-semibold text-white"
                  >
                    Send Another Note
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="ax-form-card p-5 sm:p-6 space-y-3 text-left">
                <div>
                  <p className="text-base font-bold text-white">Talk with us</p>
                  <p className="text-xs text-white/60">
                    Share what you are building and how you want your AI team to help.
                  </p>
                </div>

                {error && (
                  <div
                    role="alert"
                    className="rounded-lg bg-white text-[#13141a] px-3.5 py-2.5 text-xs font-bold"
                  >
                    {error}
                  </div>
                )}

                <label className="block space-y-1 text-xs font-bold text-white">
                  <span>Full name</span>
                  <input
                    type="text"
                    required
                    maxLength={80}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your name"
                    className="ax-input"
                  />
                </label>

                <label className="block space-y-1 text-xs font-bold text-white">
                  <span>Work email</span>
                  <input
                    type="email"
                    required
                    maxLength={120}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@company.com"
                    className="ax-input"
                  />
                </label>

                <div className="grid grid-cols-2 gap-2.5">
                  <label className="block space-y-1 text-xs font-bold text-white">
                    <span>Agency / Company</span>
                    <input
                      type="text"
                      maxLength={100}
                      value={organization}
                      onChange={(e) => setOrganization(e.target.value)}
                      placeholder="Optional"
                      className="ax-input"
                    />
                  </label>

                  <label className="block space-y-1 text-xs font-bold text-white">
                    <span>WhatsApp (optional)</span>
                    <input
                      type="tel"
                      maxLength={32}
                      value={whatsapp}
                      onChange={(e) => setWhatsapp(e.target.value)}
                      placeholder="+"
                      className="ax-input"
                    />
                  </label>
                </div>

                <fieldset className="space-y-1">
                  <legend className="text-xs font-bold text-white">I am a</legend>
                  <div className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-[#0e0d17] border border-[#c9c6ff]/20">
                    {ROLE_OPTIONS.map((opt) => (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => setRole(opt)}
                        className={`py-2 px-2 rounded-lg text-xs font-bold transition-colors ${
                          role === opt
                            ? 'bg-[#4026ec] text-white'
                            : 'text-white/65 hover:text-white'
                        }`}
                      >
                        {opt}
                      </button>
                    ))}
                  </div>
                </fieldset>

                <fieldset className="space-y-1">
                  <legend className="text-xs font-bold text-white">Looking for</legend>
                  <div className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-[#0e0d17] border border-[#c9c6ff]/20">
                    {TOPIC_OPTIONS.map((opt) => (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => setTopic(opt)}
                        className={`py-2 px-2 rounded-lg text-xs font-bold transition-colors ${
                          topic === opt
                            ? 'bg-[#4026ec] text-white'
                            : 'text-white/65 hover:text-white'
                        }`}
                      >
                        {opt}
                      </button>
                    ))}
                  </div>
                </fieldset>

                <label className="block space-y-1 text-xs font-bold text-white">
                  <span>What do you want to build or delegate?</span>
                  <textarea
                    rows={2}
                    required
                    maxLength={1500}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Tell us about your team and goals…"
                    className="ax-input resize-none"
                  />
                </label>

                <input
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  aria-hidden="true"
                  value={websiteTrap}
                  onChange={(e) => setWebsiteTrap(e.target.value)}
                  className="sr-only"
                />

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full min-h-[45px] rounded-xl bg-white text-[#13141a] font-extrabold text-sm flex items-center justify-center gap-2.5 hover:-translate-y-0.5 hover:shadow-[0_0_34px_rgba(201,198,255,0.55)] disabled:opacity-60 transition-all group"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Sending…
                    </>
                  ) : (
                    <>
                      <span>Send Message</span>
                      <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                    </>
                  )}
                </button>

                <p className="text-center text-[11px] text-white/55">
                  Ready to dive in immediately?{' '}
                  <Link href="/signup" className="text-[#c9c6ff] underline hover:text-white">
                    Create your workspace free
                  </Link>
                  .
                </p>
              </form>
            )}
          </div>
        }
      />
    </div>
  );
}
