import React from 'react';
import '@/app/marketing.css';
import { MarketingNavbar } from './marketing-navbar';
import { MarketingFooter } from './marketing-footer';

export function MarketingShell({ children }: { children: React.ReactNode }) {
  return (
    <div id="top" className="mkt-shell flex flex-col">
      {/* Load Space Grotesk & Manrope non-blockingly at runtime matching school.axrok.com */}
      <link rel="preconnect" href="https://fonts.googleapis.com" />
      <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      <link
        rel="stylesheet"
        href="https://fonts.googleapis.com/css2?family=Manrope:wght@400;500;600;700;800&family=Space+Grotesk:wght@400;500;600;700&display=swap"
      />
      <MarketingNavbar />
      <main id="main" className="flex-1">
        {children}
      </main>
      <MarketingFooter />
    </div>
  );
}
