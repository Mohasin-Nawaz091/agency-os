import React from 'react';
import '@/app/marketing.css';
import { MarketingNavbar } from './marketing-navbar';
import { MarketingFooter } from './marketing-footer';
import { MarketingMotionController } from './motion-engine';

export function MarketingShell({ children }: { children: React.ReactNode }) {
  return (
    <div id="top" className="mkt-shell flex flex-col">
      <MarketingMotionController />
      <MarketingNavbar />
      <main id="main" className="flex-1">
        {children}
      </main>
      <MarketingFooter />
    </div>
  );
}
