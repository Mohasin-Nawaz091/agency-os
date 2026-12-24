'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ArrowRight } from 'lucide-react';
import { RollText } from './primitives';
import { cn } from '@/lib/utils';

const NAV_LINKS = [
  { href: '/', label: 'Home' },
  { href: '/how-it-works', label: 'How It Works' },
  { href: '/about', label: 'About' },
  { href: '/pricing', label: 'Pricing' },
  { href: '/contact', label: 'Contact' },
];

export function MarketingNavbar() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [hiddenOnScroll, setHiddenOnScroll] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    let lastY = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 24);
      if (y > 260 && y > lastY + 6) {
        setHiddenOnScroll(true);
      } else if (y < lastY - 6 || y <= 240) {
        setHiddenOnScroll(false);
      }
      lastY = y;
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  return (
    <header
      className={cn(
        'fixed inset-x-0 top-0 z-50 transition-all duration-300',
        hiddenOnScroll && !menuOpen ? '-translate-y-full' : 'translate-y-0',
        scrolled || menuOpen
          ? 'bg-black/85 backdrop-blur-md border-b border-[#c9c6ff]/15'
          : 'bg-transparent'
      )}
    >
      <div className="max-w-[1380px] mx-auto px-5 sm:px-10 h-20 lg:h-24 grid grid-cols-2 lg:grid-cols-[1fr_auto_1fr] items-center gap-4">
        {/* Brand Wordmark */}
        <Link
          href="/"
          className="justify-self-start inline-flex items-center gap-2.5 group"
          aria-label="AGENCY OS Home"
        >
          <span className="w-9 h-9 rounded-lg bg-gradient-to-br from-[#7a66ff] to-[#4026ec] text-white flex items-center justify-center font-bold text-xs tracking-tight shadow-[0_0_24px_rgba(64,38,236,0.65)]">
            AO
          </span>
          <span className="ax-display font-semibold text-base sm:text-lg tracking-[-0.03em] text-white">
            AGENCY <span className="text-[#c9c6ff]">OS</span>
          </span>
        </Link>

        {/* Center Floating Pill Nav (Desktop) */}
        <nav aria-label="Main navigation" className="hidden lg:block ax-nav-pill">
          <div className="ax-nav-pill-inner">
            {NAV_LINKS.map((item) => {
              const active =
                item.href === '/'
                  ? pathname === '/'
                  : pathname === item.href || pathname.startsWith(`${item.href}/`);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    'rounded-md px-4 py-1.5 text-sm font-semibold transition-colors',
                    active
                      ? 'text-white bg-white/10'
                      : 'text-white/65 hover:text-white hover:bg-white/[0.06]'
                  )}
                >
                  <RollText>{item.label}</RollText>
                </Link>
              );
            })}
          </div>
        </nav>

        {/* Right Side Actions */}
        <div className="justify-self-end flex items-center gap-3 sm:gap-5">
          <Link
            href="/login"
            className="hidden sm:inline-block text-sm font-semibold text-white/75 hover:text-white transition-colors"
          >
            <RollText>Sign In</RollText>
          </Link>

          <Link href="/app" className="ax-nav-call text-white">
            <ArrowRight className="w-3.5 h-3.5 text-[#c9c6ff]" />
            <span className="hidden sm:inline">Command Center</span>
            <span className="sm:hidden">Launch</span>
          </Link>

          {/* 2-Bar Burger Toggle (Mobile/Tablet) */}
          <button
            type="button"
            onClick={() => setMenuOpen((o) => !o)}
            aria-expanded={menuOpen}
            aria-controls="ax-mobile-menu"
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="lg:hidden relative w-10 h-10 rounded-lg border border-[#c9c6ff]/20 bg-white/[0.04] flex items-center justify-center"
          >
            <span
              className={cn(
                'absolute w-5 h-0.5 bg-white rounded transition-transform duration-300',
                menuOpen ? 'rotate-45 translate-y-0' : '-translate-y-1.5'
              )}
            />
            <span
              className={cn(
                'absolute w-5 h-0.5 bg-white rounded transition-transform duration-300',
                menuOpen ? '-rotate-45 translate-y-0' : 'translate-y-1.5'
              )}
            />
          </button>
        </div>
      </div>

      {/* Mobile Full-Screen Menu */}
      {menuOpen && (
        <nav
          id="ax-mobile-menu"
          aria-label="Mobile navigation"
          className="lg:hidden bg-[#04030ef8] backdrop-blur-xl border-b border-[#c9c6ff]/20 px-6 pt-4 pb-8 space-y-2"
        >
          {NAV_LINKS.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  'block ax-display text-2xl py-3 border-b border-[#c9c6ff]/15 transition-colors',
                  active ? 'text-[#c9c6ff] font-semibold' : 'text-white/85 hover:text-white'
                )}
              >
                {item.label}
              </Link>
            );
          })}
          <div className="pt-4 flex flex-wrap items-center gap-3">
            <Link
              href="/login"
              className="px-4 py-2.5 rounded-lg border border-[#c9c6ff]/25 text-sm font-semibold text-white"
            >
              Sign In
            </Link>
            <Link
              href="/signup"
              className="px-5 py-2.5 rounded-lg bg-[#4026ec] text-sm font-bold text-white"
            >
              Create Workspace →
            </Link>
          </div>
        </nav>
      )}
    </header>
  );
}
