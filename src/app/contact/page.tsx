import React from 'react';
import type { Metadata } from 'next';
import { MarketingShell } from '@/components/marketing/marketing-shell';
import { ContactClient } from '@/components/marketing/contact-client';

export const metadata: Metadata = {
  title: 'Contact',
  description:
    'Contact the AGENCY OS team for product walkthroughs, custom AI agent workflows, or multi-workspace agency onboarding.',
};

export default function ContactPage() {
  return (
    <MarketingShell>
      <ContactClient />
    </MarketingShell>
  );
}
