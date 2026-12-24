'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import {
  MorphingParticlesCanvas,
  Poster3D,
  type ParticleEmblem,
  type PosterTone,
  type SculptureArt,
} from './three-scenes';
import { RoundArrow } from './primitives';

function motionDisabled(): boolean {
  if (typeof window === 'undefined') return true;
  if (document.documentElement.dataset.motion === 'paused') return true;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

// ============================================================================
// 1. GLOBAL MARKETING MOTION CONTROLLER
//    - Word-masked split text reveals ([data-split])
//    - Staggered scroll reveals ([data-reveal])
//    - Scroll-scrubbed Hero parallax & Bento 3D rotateX perspective tilt
//    - Magnetic hover buttons ([data-magnetic])
//    - Pointer-tracked radial glow on .ax-cell cards (--mx, --my)
// ============================================================================
export function MarketingMotionController() {
  useEffect(() => {
    // 1. Split [data-split] headings into masked word spans
    const splitTargets = Array.from(
      document.querySelectorAll<HTMLElement>('.mkt-shell [data-split="true"]')
    );

    splitTargets.forEach((el) => {
      if (el.dataset.splitDone === '1') return;
      const text = el.textContent || '';
      if (!text.trim()) return;
      el.dataset.splitDone = '1';
      el.setAttribute('aria-label', text.trim());

      const words = text.trim().split(/\s+/);
      el.innerHTML = words
        .map(
          (w, idx) =>
            `<span class="ax-word-mask" aria-hidden="true"><span class="ax-word" style="transition-delay:${Math.min(
              idx * 38,
              480
            )}ms">${w}</span></span>`
        )
        .join(' ');
    });

    // 2. IntersectionObserver for [data-split] and [data-reveal]
    const revealTargets = Array.from(
      document.querySelectorAll<HTMLElement>(
        '.mkt-shell [data-reveal="true"], .mkt-shell [data-split="true"]'
      )
    );

    if (motionDisabled()) {
      revealTargets.forEach((el) => el.classList.add('is-inview'));
    } else {
      const io = new IntersectionObserver(
        (entries) => {
          let batchIdx = 0;
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              const target = entry.target as HTMLElement;
              if (target.hasAttribute('data-reveal') && !target.style.transitionDelay) {
                target.style.transitionDelay = `${Math.min(batchIdx * 75, 360)}ms`;
                batchIdx += 1;
              }
              target.classList.add('is-inview');
              io.unobserve(target);
            }
          });
        },
        { threshold: 0.12, rootMargin: '0px 0px -6% 0px' }
      );

      revealTargets.forEach((el) => io.observe(el));

      // 3. Magnetic hover on [data-magnetic="true"]
      const magnetics = Array.from(
        document.querySelectorAll<HTMLElement>('.mkt-shell [data-magnetic="true"]')
      );
      const cleanups: Array<() => void> = [];

      magnetics.forEach((el) => {
        const onMove = (e: PointerEvent) => {
          if (e.pointerType !== 'mouse' || motionDisabled()) return;
          const rect = el.getBoundingClientRect();
          const dx = (e.clientX - rect.left - rect.width / 2) * 0.26;
          const dy = (e.clientY - rect.top - rect.height / 2) * 0.36;
          el.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`;
        };
        const onLeave = () => {
          el.style.transform = 'translate3d(0, 0, 0)';
        };
        el.addEventListener('pointermove', onMove);
        el.addEventListener('pointerleave', onLeave);
        cleanups.push(() => {
          el.removeEventListener('pointermove', onMove);
          el.removeEventListener('pointerleave', onLeave);
        });
      });

      // 4. Pointer-tracked radial spotlight on .ax-cell cards
      const cells = Array.from(document.querySelectorAll<HTMLElement>('.mkt-shell .ax-cell'));
      cells.forEach((cell) => {
        const onMove = (e: PointerEvent) => {
          const r = cell.getBoundingClientRect();
          cell.style.setProperty('--mx', `${(e.clientX - r.left).toFixed(0)}px`);
          cell.style.setProperty('--my', `${(e.clientY - r.top).toFixed(0)}px`);
        };
        cell.addEventListener('pointermove', onMove, { passive: true });
        cleanups.push(() => cell.removeEventListener('pointermove', onMove));
      });

      // 5. Scroll-scrubbed Hero copy parallax & Bento 3D perspective tilt
      let rafPending = false;
      const updateScrollScrub = () => {
        rafPending = false;
        if (motionDisabled()) return;

        const scrollY = window.scrollY;
        const heroEl = document.querySelector<HTMLElement>('.ax-hero-section');
        const heroCopy = document.querySelector<HTMLElement>('.ax-hero-copy');
        if (heroEl && heroCopy) {
          const h = heroEl.offsetHeight || 800;
          const p = Math.max(0, Math.min(1, scrollY / h));
          heroCopy.style.transform = `translate3d(0, ${(p * 95).toFixed(1)}px, 0)`;
          heroCopy.style.opacity = `${(1 - p * 0.82).toFixed(3)}`;
        }

        const bentoWrap = document.querySelector<HTMLElement>('.ax-bento-scrub-wrap');
        const bentoBox = document.querySelector<HTMLElement>('.ax-bento-scrub');
        if (bentoWrap && bentoBox) {
          const rect = bentoWrap.getBoundingClientRect();
          const vh = window.innerHeight || 800;
          // progress 0 when rect.top === vh, 1 when rect.top <= vh * 0.35
          const raw = (vh - rect.top) / (vh * 0.65);
          const p = Math.max(0, Math.min(1, raw));
          const inv = 1 - p;
          const ty = (inv * 90).toFixed(1);
          const sc = (0.92 + 0.08 * p).toFixed(4);
          const rx = (inv * 13).toFixed(2);
          bentoBox.style.transform = `perspective(1200px) translate3d(0, ${ty}px, 0) scale(${sc}) rotateX(${rx}deg)`;
        }
      };

      const onScroll = () => {
        if (!rafPending) {
          rafPending = true;
          requestAnimationFrame(updateScrollScrub);
        }
      };

      updateScrollScrub();
      window.addEventListener('scroll', onScroll, { passive: true });
      window.addEventListener('resize', onScroll, { passive: true });

      return () => {
        io.disconnect();
        cleanups.forEach((fn) => fn());
        window.removeEventListener('scroll', onScroll);
        window.removeEventListener('resize', onScroll);
      };
    }
  }, []);

  return null;
}

// ============================================================================
// 2. SCROLL-VELOCITY ACCELERATED MARQUEE (<VelocityMarquee />)
// ============================================================================
export function VelocityMarquee({
  children,
  duration = 32,
  reverse = false,
  fadeSides = true,
  className = '',
}: {
  children: React.ReactNode;
  duration?: number;
  reverse?: boolean;
  fadeSides?: boolean;
  className?: string;
}) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const wrap = wrapRef.current;
    const track = trackRef.current;
    if (!wrap || !track) return;

    let hovered = false;
    let visible = true;
    let lastScrollY = window.scrollY;
    let scrollBoost = 0;
    let smoothScale = 1;
    let progress = reverse ? -50 : 0;
    let lastTime = performance.now();
    let rafId = 0;

    const onScroll = () => {
      const dy = Math.abs(window.scrollY - lastScrollY);
      lastScrollY = window.scrollY;
      scrollBoost = Math.min(dy / 14, 3.8);
    };

    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
    });
    io.observe(wrap);

    const onEnter = () => {
      hovered = true;
    };
    const onLeave = () => {
      hovered = false;
    };

    wrap.addEventListener('pointerenter', onEnter);
    wrap.addEventListener('pointerleave', onLeave);
    window.addEventListener('scroll', onScroll, { passive: true });

    const tick = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      if (visible && !motionDisabled()) {
        scrollBoost *= 0.92;
        const targetSpeed = hovered ? 0 : 1 + scrollBoost;
        smoothScale += (targetSpeed - smoothScale) * 0.08;
        const step = (50 / duration) * dt * smoothScale;
        if (reverse) {
          progress += step;
          if (progress >= 0) progress -= 50;
        } else {
          progress -= step;
          if (progress <= -50) progress += 50;
        }
        track.style.transform = `translate3d(${progress.toFixed(3)}%, 0, 0)`;
      }

      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      io.disconnect();
      wrap.removeEventListener('pointerenter', onEnter);
      wrap.removeEventListener('pointerleave', onLeave);
      window.removeEventListener('scroll', onScroll);
    };
  }, [duration, reverse]);

  return (
    <div
      ref={wrapRef}
      className={`overflow-hidden relative ${fadeSides ? 'ax-fade-sides' : ''} ${className}`}
    >
      <div ref={trackRef} className="flex w-max will-change-transform">
        <div className="flex shrink-0">{children}</div>
        <div className="flex shrink-0" aria-hidden="true">
          {children}
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// 3. DRAGGABLE + SCROLL-SCRUBBED HORIZONTAL 3D POSTER RAIL (<DraggableImpactRail />)
// ============================================================================
export interface ImpactRailCard {
  tag: string;
  title: string;
  text: string;
  art: SculptureArt;
  tone: PosterTone;
  href: string;
}

export function DraggableImpactRail({ cards }: { cards: ImpactRailCard[] }) {
  const railRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLUListElement>(null);
  const dragState = useRef({ active: false, startX: 0, startLeft: 0, moved: false });

  useEffect(() => {
    const rail = railRef.current;
    const track = trackRef.current;
    if (!rail || !track) return;

    const onScroll = () => {
      if (motionDisabled()) return;
      const rect = rail.getBoundingClientRect();
      const vh = window.innerHeight || 800;
      const p = Math.max(0, Math.min(1, (vh - rect.top) / (vh + rect.height)));
      const shift = (0.5 - p) * 140;
      track.style.transform = `translate3d(${shift.toFixed(1)}px, 0, 0)`;

      // Grayscale -> full vibrant color scrub as section enters view
      const colorProgress = Math.max(0, Math.min(1, (vh * 0.92 - rect.top) / (vh * 0.58)));
      rail.style.setProperty('--poster-gray', `${((1 - colorProgress) * 0.85).toFixed(2)}`);
    };

    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <div
      ref={railRef}
      className="ax-impact-rail overflow-x-auto cursor-grab active:cursor-grabbing pb-4 select-none"
      onPointerDown={(e) => {
        if (e.pointerType === 'mouse' && railRef.current) {
          dragState.current = {
            active: true,
            startX: e.clientX,
            startLeft: railRef.current.scrollLeft,
            moved: false,
          };
        }
      }}
      onPointerMove={(e) => {
        const st = dragState.current;
        if (st.active && railRef.current) {
          const dx = e.clientX - st.startX;
          if (Math.abs(dx) > 5) st.moved = true;
          railRef.current.scrollLeft = st.startLeft - dx;
        }
      }}
      onPointerUp={() => {
        dragState.current.active = false;
      }}
      onPointerLeave={() => {
        dragState.current.active = false;
      }}
      onClickCapture={(e) => {
        if (dragState.current.moved) {
          e.preventDefault();
          dragState.current.moved = false;
        }
      }}
    >
      <ul
        ref={trackRef}
        className="flex items-start gap-6 w-max px-6 sm:px-20 lg:px-32 will-change-transform"
      >
        {cards.map((card, idx) => (
          <li
            key={card.title}
            data-reveal="true"
            className={`shrink-0 w-[280px] sm:w-[345px] ${idx % 2 === 1 ? 'mt-8 sm:mt-14' : ''}`}
          >
            <Link
              href={card.href}
              draggable={false}
              className="group relative block h-[380px] sm:h-[446px] rounded-xl overflow-hidden border border-[#c9c6ff]/20"
            >
              <div
                className="w-full h-full transition-[filter] duration-300"
                style={{ filter: 'grayscale(var(--poster-gray, 0))' }}
              >
                <Poster3D
                  art={card.art}
                  tone={card.tone}
                  aspect={0.78}
                  turn={idx % 2 ? 0.42 : -0.42}
                />
              </div>

              {/* Top-left floating pill tag (animates in on hover / visible on touch) */}
              <span className="ax-impact-tag absolute top-5 left-4 z-10 px-4 py-1.5 rounded-full bg-gradient-to-r from-[#7a66ff] to-[#4026ec] text-white text-xs font-bold shadow-[0_0_0_4px_#ffffff]">
                {card.tag}
              </span>

              {/* Top-right rotating diagonal arrow */}
              <div className="absolute top-4 right-4 z-10">
                <RoundArrow />
              </div>

              {/* Bottom violet gradient reveal drawer */}
              <span className="ax-impact-info absolute inset-x-0 bottom-0 z-10 pt-20 pb-6 px-6 bg-gradient-to-t from-[#4026ec] via-[#4026ec]/90 to-transparent flex flex-col gap-1.5">
                <strong className="text-lg sm:text-xl font-bold text-white leading-snug">
                  {card.title}
                </strong>
                <span className="text-xs sm:text-sm text-white/90 leading-relaxed">
                  {card.text}
                </span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

// ============================================================================
// 4. INTERACTIVE CURVED SVG ARC DIAL + 3D MORPHING PARTICLES STORYCASE
// ============================================================================
export interface DialStoryChapter {
  step: string;
  label: string;
  text: string;
  shape: ParticleEmblem;
}

const DIAL_GEOM = {
  vertical: { width: 300, height: 760, cx: -460, cy: 380, r: 620, from: -34, to: 34 },
  horizontal: { width: 360, height: 130, cx: 180, cy: 545, r: 485, from: -110, to: -70 },
};

function ArcDialSvg({
  orientation,
  chapters,
  activeIndex,
  onChange,
}: {
  orientation: 'vertical' | 'horizontal';
  chapters: DialStoryChapter[];
  activeIndex: number;
  onChange: (idx: number) => void;
}) {
  const g = DIAL_GEOM[orientation];
  const isVert = orientation === 'vertical';
  const maxIdx = chapters.length - 1;
  const svgRef = useRef<SVGSVGElement>(null);
  const draggingRef = useRef(false);

  const degForIndex = useCallback(
    (idx: number) => g.from + ((g.to - g.from) * idx) / maxIdx,
    [g.from, g.to, maxIdx]
  );

  const pointAt = useCallback(
    (deg: number, radius = g.r) => {
      const rad = (deg * Math.PI) / 180;
      return {
        x: +(g.cx + radius * Math.cos(rad)).toFixed(2),
        y: +(g.cy + radius * Math.sin(rad)).toFixed(2),
      };
    },
    [g.cx, g.cy, g.r]
  );

  const selectFromPointer = (clientX: number, clientY: number) => {
    const ctm = svgRef.current?.getScreenCTM();
    if (!ctm) return;
    const pt = new DOMPoint(clientX, clientY).matrixTransform(ctm.inverse());
    const angle = (Math.atan2(pt.y - g.cy, pt.x - g.cx) * 180) / Math.PI;
    const normalized = Math.round(((angle - g.from) / (g.to - g.from)) * maxIdx);
    onChange(Math.max(0, Math.min(maxIdx, normalized)));
  };

  const pStart = pointAt(g.from - 6);
  const pEnd = pointAt(g.to + 6);
  const knobPos = pointAt(degForIndex(activeIndex));
  const arcPath = `M${pStart.x} ${pStart.y} A${g.r} ${g.r} 0 0 1 ${pEnd.x} ${pEnd.y}`;
  const gradId = `ax-arc-${orientation}`;

  return (
    <svg
      ref={svgRef}
      viewBox={`0 0 ${g.width} ${g.height}`}
      role="slider"
      tabIndex={0}
      aria-label="Agency OS Vision Dial"
      aria-orientation={orientation}
      aria-valuemin={1}
      aria-valuemax={chapters.length}
      aria-valuenow={activeIndex + 1}
      aria-valuetext={`${chapters[activeIndex].step} — ${chapters[activeIndex].label}`}
      onKeyDown={(e) => {
        if (e.key === 'ArrowDown' || e.key === 'ArrowRight') {
          e.preventDefault();
          onChange(Math.min(maxIdx, activeIndex + 1));
        } else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
          e.preventDefault();
          onChange(Math.max(0, activeIndex - 1));
        }
      }}
      onPointerDown={(e) => {
        draggingRef.current = true;
        e.currentTarget.setPointerCapture(e.pointerId);
        selectFromPointer(e.clientX, e.clientY);
      }}
      onPointerMove={(e) => {
        if (draggingRef.current) selectFromPointer(e.clientX, e.clientY);
      }}
      onPointerUp={() => {
        draggingRef.current = false;
      }}
      onPointerCancel={() => {
        draggingRef.current = false;
      }}
      className={`select-none cursor-grab active:cursor-grabbing overflow-visible ${
        isVert ? 'hidden lg:block w-full h-[680px]' : 'block lg:hidden w-full max-w-[380px] mx-auto'
      }`}
    >
      <defs>
        <linearGradient
          id={gradId}
          gradientUnits="userSpaceOnUse"
          x1={isVert ? 0 : pStart.x}
          y1={isVert ? pStart.y : 0}
          x2={isVert ? 0 : pEnd.x}
          y2={isVert ? pEnd.y : 0}
        >
          <stop offset="0" stopColor="#4026EC" stopOpacity="0" />
          <stop offset="0.5" stopColor="#C9C6FF" />
          <stop offset="1" stopColor="#4026EC" stopOpacity="0" />
        </linearGradient>
      </defs>

      <path
        d={arcPath}
        stroke={`url(#${gradId})`}
        strokeWidth="12"
        fill="none"
        opacity="0.22"
        style={{ filter: 'blur(8px)' }}
      />
      <path d={arcPath} stroke={`url(#${gradId})`} strokeWidth="1.6" fill="none" />

      {Array.from({ length: maxIdx * 6 + 1 }, (_, i) => {
        const deg = g.from + ((g.to - g.from) * (i / 6)) / maxIdx;
        const inner = pointAt(deg, g.r + 7);
        const outer = pointAt(deg, g.r + (i % 6 === 0 ? 20 : 11));
        return (
          <line
            key={i}
            x1={inner.x}
            y1={inner.y}
            x2={outer.x}
            y2={outer.y}
            stroke={i % 6 === 0 ? 'rgba(201,198,255,0.68)' : 'rgba(201,198,255,0.2)'}
            strokeWidth="1"
          />
        );
      })}

      {chapters.map((ch, idx) => {
        const pos = pointAt(degForIndex(idx), g.r + (isVert ? 46 : 32));
        const active = idx === activeIndex;
        return (
          <text
            key={ch.step}
            x={pos.x}
            y={pos.y}
            textAnchor={isVert ? 'start' : 'middle'}
            dominantBaseline="middle"
            onClick={() => onChange(idx)}
            className="cursor-pointer transition-all duration-300"
            style={{
              fill: active ? '#FFFFFF' : 'rgba(255,255,255,0.52)',
              fontSize: active ? '22px' : '13px',
              fontWeight: 700,
              fontFamily: 'var(--ax-font-display)',
            }}
          >
            {ch.step}
          </text>
        );
      })}

      <g
        transform={`translate(${knobPos.x} ${knobPos.y})`}
        style={{ transition: 'transform 0.55s cubic-bezier(0.22, 1, 0.36, 1)' }}
      >
        <circle r="40" fill="#4026EC" opacity="0.55" style={{ filter: 'blur(13px)' }} />
        <circle r="22" fill="#ECEBFF" />
        <path
          d={isVert ? 'm-5-4 5-6 5 6m-10 8 5 6 5-6' : 'm-4-5-6 5 6 5m8-10 6 5-6 5'}
          fill="none"
          stroke="#13141a"
          strokeWidth="2.3"
        />
      </g>
    </svg>
  );
}

export function InteractiveVisionShowcase({
  chapters,
  rightSlot,
}: {
  chapters: DialStoryChapter[];
  rightSlot: React.ReactNode;
}) {
  const [index, setIndex] = useState(0);
  const interactedRef = useRef(false);

  useEffect(() => {
    const timer = window.setInterval(() => {
      if (!interactedRef.current && !motionDisabled()) {
        setIndex((i) => (i + 1) % chapters.length);
      }
    }, 4200);
    return () => window.clearInterval(timer);
  }, [chapters.length]);

  const handleSelect = (nextIdx: number) => {
    interactedRef.current = true;
    setIndex(nextIdx);
  };

  const current = chapters[index];

  return (
    <div className="max-w-[1360px] mx-auto px-5 sm:px-10 py-14 grid grid-cols-1 lg:grid-cols-[1fr_250px_430px] gap-8 items-center">
      {/* Left: Animated Story + 3,600 Morphing 3D GLSL Particles */}
      <div className="flex flex-col items-center text-center gap-3">
        <p className="text-sm font-bold flex items-center gap-2.5 text-white">
          <b className="text-[#7a66ff] font-mono">{current.step}</b>
          <span>{current.label}</span>
        </p>
        <p
          key={current.step}
          className="ax-display text-2xl sm:text-[1.75rem] tracking-[-0.03em] leading-[1.3] text-white max-w-[22ch] min-h-[3.9em] animate-[axFadeUp_0.5s_ease-out]"
        >
          {current.text}
        </p>
        <MorphingParticlesCanvas shape={current.shape} />
      </div>

      {/* Middle: Draggable Curved SVG Arc Dial */}
      <div className="relative flex items-center justify-center">
        <ArcDialSvg
          orientation="vertical"
          chapters={chapters}
          activeIndex={index}
          onChange={handleSelect}
        />
        <ArcDialSvg
          orientation="horizontal"
          chapters={chapters}
          activeIndex={index}
          onChange={handleSelect}
        />
      </div>

      {/* Right: Interactive Form / CTA Card */}
      <div>{rightSlot}</div>
    </div>
  );
}
