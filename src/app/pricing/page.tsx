import React from 'react';
import type { Metadata } from 'next';
import { MarketingShell } from '@/components/marketing/marketing-shell';
import { PricingClient } from '@/components/marketing/pricing-client';

export const metadata: Metadata = {
  title: 'Pricing',
  description:
    'Simple, transparent plans for solo founders, digital agencies, and multi-workspace studios using AGENCY OS.',
};

export default function PricingPage() {
  return (
    <MarketingShell>
      <PricingClient />
    </MarketingShell>
  );
}
