'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Building2, Check, Loader2 } from 'lucide-react';
import { useToast } from '@/components/ui/toast';
import type { CompanyProfile } from '@/types/database';

interface CompanyProfileEditorProps {
  organizationId: string;
  initialProfile: CompanyProfile | null;
}

export function CompanyProfileEditor({
  organizationId,
  initialProfile,
}: CompanyProfileEditorProps) {
  const router = useRouter();
  const { toast } = useToast();

  const [industry, setIndustry] = useState(initialProfile?.industry ?? '');
  const [description, setDescription] = useState(initialProfile?.description ?? '');
  const [services, setServices] = useState(initialProfile?.services ?? '');
  const [targetAudience, setTargetAudience] = useState(initialProfile?.target_audience ?? '');
  const [brandVoice, setBrandVoice] = useState(initialProfile?.brand_voice ?? '');
  const [goals, setGoals] = useState(initialProfile?.goals ?? '');
  const [saving, setSaving] = useState(false);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch('/api/company-profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          organizationId,
          industry,
          description,
          services,
          target_audience: targetAudience,
          brand_voice: brandVoice,
          goals,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to save company profile');
      }
      toast({
        title: 'Company profile saved',
        description: 'Compact profile summary cached for specialist AI agents.',
        variant: 'success',
      });
      router.refresh();
    } catch (err) {
      toast({
        title: 'Save failed',
        description: err instanceof Error ? err.message : 'Unexpected error',
        variant: 'error',
      });
    } finally {
      setSaving(false);
    }
  }

  return (
    <form
      onSubmit={handleSave}
      className="bg-canvas border border-line rounded-lg p-5 shadow-subtle space-y-4"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-line-subtle">
        <div className="flex items-center gap-2">
          <Building2 className="w-4 h-4 text-accent" />
          <div>
            <h2 className="text-sm font-semibold text-ink">Company Identity &amp; Core Context</h2>
            <p className="text-xs text-ink-secondary">
              Verified profile fields are summarized once and injected selectively into agent calls.
            </p>
          </div>
        </div>
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center justify-center gap-1.5 px-3.5 py-1.5 rounded-md bg-ink text-white text-xs font-semibold hover:bg-ink/90 disabled:opacity-50"
        >
          {saving ? (
            <>
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
              Saving…
            </>
          ) : (
            <>
              <Check className="w-3.5 h-3.5" />
              Save Profile
            </>
          )}
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="cp-industry" className="block text-xs font-medium text-ink mb-1">
            Industry / Category
          </label>
          <input
            id="cp-industry"
            type="text"
            value={industry}
            onChange={(e) => setIndustry(e.target.value)}
            placeholder="e.g. B2B Digital Marketing & Growth Agency"
            className="w-full rounded-md border border-line bg-canvas px-3 py-2 text-xs text-ink placeholder:text-ink-muted focus:border-accent"
          />
        </div>

        <div>
          <label htmlFor="cp-voice" className="block text-xs font-medium text-ink mb-1">
            Brand Voice &amp; Tone
          </label>
          <input
            id="cp-voice"
            type="text"
            value={brandVoice}
            onChange={(e) => setBrandVoice(e.target.value)}
            placeholder="e.g. Clear, authoritative, practical, zero hype"
            className="w-full rounded-md border border-line bg-canvas px-3 py-2 text-xs text-ink placeholder:text-ink-muted focus:border-accent"
          />
        </div>

        <div className="sm:col-span-2">
          <label htmlFor="cp-desc" className="block text-xs font-medium text-ink mb-1">
            Company Overview &amp; Positioning
          </label>
          <textarea
            id="cp-desc"
            rows={2}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="What your company builds or delivers, where you operate, and what differentiates you."
            className="w-full rounded-md border border-line bg-canvas px-3 py-2 text-xs text-ink placeholder:text-ink-muted focus:border-accent"
          />
        </div>

        <div>
          <label htmlFor="cp-services" className="block text-xs font-medium text-ink mb-1">
            Core Services / Products
          </label>
          <textarea
            id="cp-services"
            rows={2}
            value={services}
            onChange={(e) => setServices(e.target.value)}
            placeholder="e.g. Paid acquisition, conversion copywriting, LinkedIn demand generation"
            className="w-full rounded-md border border-line bg-canvas px-3 py-2 text-xs text-ink placeholder:text-ink-muted focus:border-accent"
          />
        </div>

        <div>
          <label htmlFor="cp-audience" className="block text-xs font-medium text-ink mb-1">
            Target Market &amp; Ideal Customer
          </label>
          <textarea
            id="cp-audience"
            rows={2}
            value={targetAudience}
            onChange={(e) => setTargetAudience(e.target.value)}
            placeholder="e.g. Founder-led SMEs and ecommerce brands with 5–50 employees"
            className="w-full rounded-md border border-line bg-canvas px-3 py-2 text-xs text-ink placeholder:text-ink-muted focus:border-accent"
          />
        </div>

        <div className="sm:col-span-2">
          <label htmlFor="cp-goals" className="block text-xs font-medium text-ink mb-1">
            Current Quarter Goals &amp; Guardrails
          </label>
          <textarea
            id="cp-goals"
            rows={2}
            value={goals}
            onChange={(e) => setGoals(e.target.value)}
            placeholder="e.g. Sign 8 retainer clients in Q1, keep CAC under $250, focus strictly on organic LinkedIn + direct outreach"
            className="w-full rounded-md border border-line bg-canvas px-3 py-2 text-xs text-ink placeholder:text-ink-muted focus:border-accent"
          />
        </div>
      </div>
    </form>
  );
}
