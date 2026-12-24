import React from 'react';
import Link from 'next/link';
import { MarketingShell } from '@/components/marketing/marketing-shell';
import { HeroWaveCanvas } from '@/components/marketing/three-scenes';
import { BoxedWord, CornerTag, RingButton } from '@/components/marketing/primitives';

export default function NotFoundPage() {
  return (
    <MarketingShell>
      <section className="ax-3d-section min-h-[640px] pt-40 pb-28 px-5 flex items-center justify-center text-center">
        <div className="absolute inset-0 ax-inner-aura z-0" aria-hidden="true" />
        <HeroWaveCanvas variant="home" />
        <div className="relative z-10 max-w-2xl mx-auto flex flex-col items-center gap-5">
          <CornerTag>404 · Not Found</CornerTag>
          <h1 className="text-4xl sm:text-6xl font-medium tracking-[-0.03em] text-white">
            Page <BoxedWord>Not Found</BoxedWord>
          </h1>
          <p className="text-base text-white/72 leading-relaxed">
            The route you requested may have moved. Head back to the home overview or jump directly
            into the Founder Command Center.
          </p>
          <div className="pt-3 flex flex-wrap justify-center gap-3">
            <RingButton href="/">Back To Home</RingButton>
            <Link href="/app" className="ax-btn-ghost">
              Open Command Center →
            </Link>
          </div>
        </div>
      </section>
    </MarketingShell>
  );
}
