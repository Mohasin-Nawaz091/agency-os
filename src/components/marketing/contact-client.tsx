'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ArrowRight, CheckCircle2, Loader2, Mail, MessageSquare, ShieldCheck } from 'lucide-react';
import { BoxedWord, CornerTag } from './primitives';

const ROLE_OPTIONS = ['Founder', 'Agency', 'Studio'] as const;
const TOPIC_OPTIONS = ['Demo', 'Custom Agents', 'Enterprise'] as const;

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
    <section className="relative pt-32 pb-24 px-5 sm:px-10 overflow-hidden">
      <div
        className="absolute inset-0 bg-[radial-gradient(ellipse_52%_72%_at_28%_42%,rgba(64,38,236,0.28),transparent_70%)] -z-10"
        aria-hidden="true"
      />

      <div className="max-w-[1260px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
        {/* Left Story & Direct Channels (AXROK Waitlist Left Column Style) */}
        <div className="lg:col-span-6 space-y-6">
          <CornerTag>Contact &amp; Walkthroughs</CornerTag>
          <h1 className="text-4xl sm:text-5xl lg:text-[3.4rem] font-medium tracking-[-0.03em] leading-[1.12] text-white">
            Bring Coordinated AI Execution To <BoxedWord>Your Agency</BoxedWord>
          </h1>
          <p className="text-base text-white/72 leading-relaxed max-w-xl">
            Have questions about deploying AGENCY OS for your team, configuring custom specialist
            agents, or isolating multiple client workspaces on Supabase? Send us a note—or jump
            straight into a live workspace right now.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
            <div className="ax-cell p-5 space-y-2">
              <div className="w-9 h-9 rounded-lg bg-[#4026ec]/25 border border-[#7a66ff]/40 flex items-center justify-center text-[#c9c6ff]">
                <MessageSquare className="w-4 h-4" />
              </div>
              <h2 className="text-sm font-semibold text-white">Instant Self-Serve Access</h2>
              <p className="text-xs text-white/65 leading-relaxed">
                No waiting list required—create an organization account and run the 4-agent workflow
                immediately.
              </p>
              <Link
                href="/signup"
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#c9c6ff] hover:text-white pt-1"
              >
                Create Workspace <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="ax-cell p-5 space-y-2">
              <div className="w-9 h-9 rounded-lg bg-[#4026ec]/25 border border-[#7a66ff]/40 flex items-center justify-center text-[#c9c6ff]">
                <Mail className="w-4 h-4" />
              </div>
              <h2 className="text-sm font-semibold text-white">Architecture &amp; Partnerships</h2>
              <p className="text-xs text-white/65 leading-relaxed">
                Need custom PRD/SRS schemas, multi-provider routing advice, or dedicated onboarding?
              </p>
              <span className="inline-flex items-center gap-1.5 text-xs font-mono text-[#c9c6ff] pt-1">
                <ShieldCheck className="w-3.5 h-3.5" /> Response within 24h
              </span>
            </div>
          </div>
        </div>

        {/* Right Form Card (Exact AXROK .form-card + .segments + white .submit aesthetic!) */}
        <div className="lg:col-span-6">
          <div className="max-w-[490px] mx-auto lg:ml-auto">
            <div className="mb-4">
              <span className="inline-block border border-[#c9c6ff]/20 bg-[#0d0c14] rounded px-2.5 py-1 text-xs font-medium text-[#c9c6ff]">
                For founders, agencies &amp; engineering teams
              </span>
              <h2 className="mt-2 text-2xl font-bold tracking-tight text-white">
                Get in touch.{' '}
                <span className="text-[#c9c6ff] font-normal">Let&apos;s scope your workflow.</span>
              </h2>
            </div>

            {confirmation ? (
              <div className="ax-form-card p-7 space-y-4">
                <div className="w-11 h-11 rounded-full bg-emerald-500/20 border border-emerald-400/40 flex items-center justify-center text-emerald-300">
                  <CheckCircle2 className="w-6 h-6" />
                </div>
                <h3 className="text-xl font-semibold text-white">Inquiry Received</h3>
                <p className="text-sm text-white/75 leading-relaxed">{confirmation.summary}</p>
                <div className="p-3 rounded-lg bg-[#141320] border border-[#c9c6ff]/20 text-xs font-mono text-[#c9c6ff]">
                  Reference ID: {confirmation.referenceId}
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
              <form onSubmit={handleSubmit} className="ax-form-card p-5 sm:p-6 space-y-3.5">
                <div>
                  <p className="text-base font-bold text-white">Send a message</p>
                  <p className="text-xs text-white/60">
                    Tell us about your team and what workflows you want to automate.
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

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <label className="block space-y-1 text-xs font-bold text-white">
                    <span>Full name</span>
                    <input
                      type="text"
                      required
                      maxLength={80}
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Sara Ahmed"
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
                      placeholder="sara@agency.io"
                      className="ax-input"
                    />
                  </label>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <label className="block space-y-1 text-xs font-bold text-white">
                    <span>Organization / Agency</span>
                    <input
                      type="text"
                      maxLength={100}
                      value={organization}
                      onChange={(e) => setOrganization(e.target.value)}
                      placeholder="Crescent Digital"
                      className="ax-input"
                    />
                  </label>

                  <label className="block space-y-1 text-xs font-bold text-white">
                    <span>WhatsApp / Phone (optional)</span>
                    <input
                      type="tel"
                      maxLength={32}
                      value={whatsapp}
                      onChange={(e) => setWhatsapp(e.target.value)}
                      placeholder="+92 ..."
                      className="ax-input"
                    />
                  </label>
                </div>

                {/* AXROK-style Segmented Selector 1: I represent a */}
                <fieldset className="space-y-1.5">
                  <legend className="text-xs font-bold text-white">I represent a</legend>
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

                {/* AXROK-style Segmented Selector 2: Interested in */}
                <fieldset className="space-y-1.5">
                  <legend className="text-xs font-bold text-white">Interested in</legend>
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
                  <span>How can we help?</span>
                  <textarea
                    rows={3}
                    required
                    maxLength={1500}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Tell us about the deliverables, research, or campaigns your team runs…"
                    className="ax-input resize-none"
                  />
                </label>

                {/* Anti-spam honeypot */}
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
                  className="w-full min-h-[46px] rounded-xl bg-white text-[#13141a] font-extrabold text-sm flex items-center justify-center gap-2.5 hover:-translate-y-0.5 hover:shadow-[0_0_34px_rgba(201,198,255,0.55)] disabled:opacity-60 transition-all group"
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
                  Want to jump right in?{' '}
                  <Link href="/signup" className="text-[#c9c6ff] underline hover:text-white">
                    Create a free workspace instantly
                  </Link>
                  .
                </p>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
