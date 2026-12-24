import React from 'react';
import Link from 'next/link';

export function MarketingFooter() {
  return (
    <footer className="border-t border-[#c9c6ff]/15 bg-black pt-12 pb-14 px-5 sm:px-10 overflow-hidden">
      <div className="max-w-[1360px] mx-auto">
        {/* Giant AXROK-style Gradient Display Wordmark */}
        <div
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
              One workspace. One shared Company Brain. A coordinated AI workforce of CEO, Research,
              Product, and Marketing specialists—with the founder in control.
            </p>
            <p className="text-xs text-[#c9c6ff]/70">
              Human-in-the-loop by design · Strict Supabase RLS tenant isolation
            </p>
          </div>

          {/* Platform Navigation */}
          <nav aria-label="Platform links" className="flex flex-col gap-2.5">
            <h2 className="text-xs font-bold uppercase tracking-wider text-white mb-1">
              Platform
            </h2>
            <Link
              href="/how-it-works"
              className="text-sm text-white/65 hover:text-white hover:translate-x-1 transition-all"
            >
              How It Works
            </Link>
            <Link
              href="/pricing"
              className="text-sm text-white/65 hover:text-white hover:translate-x-1 transition-all"
            >
              Pricing &amp; Plans
            </Link>
            <Link
              href="/about"
              className="text-sm text-white/65 hover:text-white hover:translate-x-1 transition-all"
            >
              About AGENCY OS
            </Link>
            <Link
              href="/contact"
              className="text-sm text-white/65 hover:text-white hover:translate-x-1 transition-all"
            >
              Contact &amp; Demo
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
              Workflow Engine
            </Link>
            <Link
              href="/app/deliverables"
              className="text-sm text-white/65 hover:text-white hover:translate-x-1 transition-all"
            >
              Deliverables &amp; Approvals
            </Link>
          </nav>

          {/* Get Started */}
          <div className="space-y-3">
            <h2 className="text-xs font-bold uppercase tracking-wider text-white mb-1">
              Get Started
            </h2>
            <p className="text-sm text-white/65 leading-relaxed">
              Launch your isolated agency workspace in under 60 seconds with Gemini &amp; OpenAI
              provider failover.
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
          <span>© {new Date().getFullYear()} AGENCY OS. All rights reserved.</span>
          <a href="#top" className="text-[#c9c6ff] hover:text-white transition-colors">
            Back to top ↑
          </a>
        </div>
      </div>
    </footer>
  );
}
