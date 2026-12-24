'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';

export function MarketingFooter() {
  const footerRef = useRef<HTMLElement>(null);
  const wordRef = useRef<HTMLDivElement>(null);
  const [motionPaused, setMotionPaused] = useState(false);

  useEffect(() => {
    document.documentElement.dataset.motion = motionPaused ? 'paused' : 'playing';
  }, [motionPaused]);

  useEffect(() => {
    const footer = footerRef.current;
    const word = wordRef.current;
    if (!footer || !word) return;

    let autoPhase = 0;
    let userHovering = false;
    let rafId = 0;

    const animateSpotlight = () => {
      if (!userHovering && document.documentElement.dataset.motion !== 'paused') {
        autoPhase += 0.012;
        const gx = 50 + Math.sin(autoPhase) * 28;
        word.style.setProperty('--gx', `${gx.toFixed(1)}%`);
        word.style.setProperty('--gy', '55%');
      }
      rafId = requestAnimationFrame(animateSpotlight);
    };
    rafId = requestAnimationFrame(animateSpotlight);

    const onPointerMove = (e: PointerEvent) => {
      const rect = word.getBoundingClientRect();
      userHovering = true;
      const gx = ((e.clientX - rect.left) / Math.max(rect.width, 1)) * 100;
      const gy = ((e.clientY - rect.top) / Math.max(rect.height, 1)) * 100;
      word.style.setProperty('--gx', `${gx.toFixed(1)}%`);
      word.style.setProperty('--gy', `${gy.toFixed(1)}%`);
    };

    const onPointerLeave = () => {
      userHovering = false;
    };

    footer.addEventListener('pointermove', onPointerMove, { passive: true });
    footer.addEventListener('pointerleave', onPointerLeave);

    return () => {
      cancelAnimationFrame(rafId);
      footer.removeEventListener('pointermove', onPointerMove);
      footer.removeEventListener('pointerleave', onPointerLeave);
    };
  }, []);

  return (
    <footer
      ref={footerRef}
      className="border-t border-[#c9c6ff]/15 bg-black pt-12 pb-14 px-5 sm:px-10 overflow-hidden"
    >
      <div className="max-w-[1360px] mx-auto">
        {/* Giant Interactive Spotlight Display Wordmark */}
        <div
          ref={wordRef}
          data-reveal="true"
          aria-hidden="true"
          className="ax-footer-wordmark text-center text-[15vw] sm:text-[13.5vw] lg:text-[11.8rem] tracking-[-0.055em] py-2"
        >
          AGENCY OS
        </div>

        <div className="mt-10 pt-10 border-t border-[#c9c6ff]/15 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-[1.8fr_0.9fr_0.9fr_1.1fr] gap-10">
          {/* Brand Column */}
          <div className="space-y-4">
            <Link href="/" className="inline-flex items-center gap-2.5">
              <span className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#7a66ff] to-[#4026ec] text-white flex items-center justify-center font-bold text-xs">
                AO
              </span>
              <span className="ax-display font-semibold text-base text-white">
                AGENCY <span className="text-[#c9c6ff]">OS</span>
              </span>
            </Link>
            <p className="text-sm text-white/65 max-w-sm leading-relaxed">
              One calm workspace. One compounding Company Brain. A coordinated AI workforce of
              Chief of Staff, Research, Product, and Marketing specialists—with the founder in
              command.
            </p>
            <button
              type="button"
              aria-pressed={motionPaused}
              onClick={() => setMotionPaused((p) => !p)}
              className="text-xs text-[#c9c6ff] underline underline-offset-4 hover:text-white transition-colors"
            >
              {motionPaused ? 'Play motion' : 'Pause motion'}
            </button>
          </div>

          {/* Platform Navigation */}
          <nav aria-label="Platform links" className="flex flex-col gap-2.5">
            <h2 className="text-xs font-bold uppercase tracking-wider text-white mb-1">
              Explore
            </h2>
            <Link
              href="/how-it-works"
              className="text-sm text-white/65 hover:text-white hover:translate-x-1 transition-all"
            >
              How It Works
            </Link>
            <Link
              href="/about"
              className="text-sm text-white/65 hover:text-white hover:translate-x-1 transition-all"
            >
              Our Vision
            </Link>
            <Link
              href="/pricing"
              className="text-sm text-white/65 hover:text-white hover:translate-x-1 transition-all"
            >
              Pricing &amp; Plans
            </Link>
            <Link
              href="/contact"
              className="text-sm text-white/65 hover:text-white hover:translate-x-1 transition-all"
            >
              Contact Us
            </Link>
          </nav>

          {/* Workforce Modules */}
          <nav aria-label="Workspace modules" className="flex flex-col gap-2.5">
            <h2 className="text-xs font-bold uppercase tracking-wider text-white mb-1">
              Workspace
            </h2>
            <Link
              href="/app"
              className="text-sm text-white/65 hover:text-white hover:translate-x-1 transition-all"
            >
              Command Center
            </Link>
            <Link
              href="/app/knowledge"
              className="text-sm text-white/65 hover:text-white hover:translate-x-1 transition-all"
            >
              Company Brain
            </Link>
            <Link
              href="/app/workflows"
              className="text-sm text-white/65 hover:text-white hover:translate-x-1 transition-all"
            >
              Live Workflows
            </Link>
            <Link
              href="/app/deliverables"
              className="text-sm text-white/65 hover:text-white hover:translate-x-1 transition-all"
            >
              Deliverables &amp; Sign-Off
            </Link>
          </nav>

          {/* Get Started */}
          <div className="space-y-3">
            <h2 className="text-xs font-bold uppercase tracking-wider text-white mb-1">
              Start Building
            </h2>
            <p className="text-sm text-white/65 leading-relaxed">
              Give your agency or startup one shared memory and four coordinated AI specialists in
              under a minute.
            </p>
            <div className="pt-1 flex flex-wrap gap-2.5">
              <Link
                href="/signup"
                className="px-4 py-2 rounded-lg bg-[#4026ec] hover:bg-[#5238ff] text-xs font-bold text-white transition-colors"
              >
                Create Workspace →
              </Link>
              <Link
                href="/login"
                className="px-4 py-2 rounded-lg border border-[#c9c6ff]/25 hover:border-[#7a66ff] text-xs font-semibold text-white transition-colors"
              >
                Sign In
              </Link>
            </div>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-[#c9c6ff]/10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-white/45">
          <span>© {new Date().getFullYear()} AGENCY OS. Built for founders and creative operators.</span>
          <a href="#top" className="text-[#c9c6ff] hover:text-white transition-colors">
            Back to top ↑
          </a>
        </div>
      </div>
    </footer>
  );
}
