import React from 'react';
import Link from 'next/link';
import { cn } from '@/lib/utils';

export function RollText({ children }: { children: React.ReactNode }) {
  return (
    <span className="ax-roll">
      <span>{children}</span>
      <span aria-hidden="true">{children}</span>
    </span>
  );
}

export function BoxedWord({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <span className={cn('ax-boxed', className)}>
      <b className="ax-c" aria-hidden="true" />
      <b className="ax-c" aria-hidden="true" />
      <b className="ax-c" aria-hidden="true" />
      <b className="ax-c" aria-hidden="true" />
      <span>{children}</span>
    </span>
  );
}

export function CornerTag({
  children,
  light = false,
  className,
}: {
  children: React.ReactNode;
  light?: boolean;
  className?: string;
}) {
  return (
    <span className={cn('ax-tag', light && 'ax-tag-light', className)}>
      <b className="ax-c" aria-hidden="true" />
      <b className="ax-c" aria-hidden="true" />
      <b className="ax-c" aria-hidden="true" />
      <b className="ax-c" aria-hidden="true" />
      {children}
    </span>
  );
}

export function RingButton({
  href,
  children,
  className,
}: {
  href: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <span className={cn('ax-btn-ring', className)} data-magnetic="true">
      <Link href={href} className="ax-btn">
        <RollText>
          {children} <span aria-hidden="true">→</span>
        </RollText>
      </Link>
    </span>
  );
}

export function RoundArrow() {
  return (
    <span className="ax-round-arrow" aria-hidden="true">
      <svg
        width="20"
        height="20"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.9"
      >
        <path d="M6 18 18 6M8 6h10v10" />
      </svg>
    </span>
  );
}

export function SectionHead({
  tag,
  title,
  subtitle,
  light = false,
}: {
  tag: string;
  title: React.ReactNode;
  subtitle?: string;
  light?: boolean;
}) {
  const isPlainString = typeof title === 'string';
  return (
    <div className="max-w-3xl mx-auto text-center flex flex-col items-center gap-4 mb-12 px-4">
      <div data-reveal="true">
        <CornerTag light={light}>{tag}</CornerTag>
      </div>
      <h2
        data-split={isPlainString ? 'true' : undefined}
        data-reveal={!isPlainString ? 'true' : undefined}
        className={cn(
          'text-3xl sm:text-4xl lg:text-[2.7rem] font-medium tracking-[-0.03em] leading-[1.18]',
          light ? 'text-[#13141a]' : 'text-white'
        )}
      >
        {title}
      </h2>
      {subtitle && (
        <p
          data-reveal="true"
          className={cn(
            'text-sm sm:text-base max-w-2xl leading-relaxed',
            light ? 'text-[#4b4d61]' : 'text-white/70'
          )}
        >
          {subtitle}
        </p>
      )}
    </div>
  );
}

export type PosterVariant =
  | 'orchestrator'
  | 'brain'
  | 'research'
  | 'product'
  | 'marketing'
  | 'approval';

export function PosterGraphic({
  variant,
  light = false,
}: {
  variant: PosterVariant;
  light?: boolean;
}) {
  const stroke = light ? '#4026ec' : '#c9c6ff';
  const accent = light ? '#13141a' : '#7a66ff';

  return (
    <svg
      viewBox="0 0 320 220"
      fill="none"
      aria-hidden="true"
      className="w-full h-full opacity-80 transition-transform duration-700 group-hover:scale-105"
    >
      {/* Subtle coordinate grid */}
      <path
        d="M0 55H320M0 110H320M0 165H320M80 0V220M160 0V220M240 0V220"
        stroke={stroke}
        strokeOpacity={light ? '0.12' : '0.1'}
        strokeWidth="1"
      />
      {variant === 'orchestrator' && (
        <>
          <circle cx="160" cy="64" r="22" stroke={stroke} strokeWidth="1.6" />
          <circle cx="160" cy="64" r="7" fill={accent} />
          <path
            d="M160 86V118M160 118L84 152M160 118V156M160 118L236 152"
            stroke={stroke}
            strokeWidth="1.5"
          />
          <rect x="58" y="152" width="52" height="30" rx="6" stroke={stroke} strokeWidth="1.4" />
          <rect x="134" y="156" width="52" height="30" rx="6" stroke={accent} strokeWidth="1.6" />
          <rect x="210" y="152" width="52" height="30" rx="6" stroke={stroke} strokeWidth="1.4" />
        </>
      )}
      {variant === 'brain' && (
        <>
          <circle cx="160" cy="110" r="64" stroke={stroke} strokeOpacity="0.35" strokeDasharray="4 4" />
          <circle cx="160" cy="110" r="40" stroke={stroke} strokeWidth="1.5" />
          <circle cx="160" cy="110" r="12" fill={accent} />
          <circle cx="112" cy="82" r="6" fill={stroke} />
          <circle cx="212" cy="86" r="6" fill={stroke} />
          <circle cx="126" cy="152" r="6" fill={stroke} />
          <circle cx="204" cy="144" r="6" fill={stroke} />
          <path
            d="M112 82L160 110M212 86L160 110M126 152L160 110M204 144L160 110"
            stroke={stroke}
            strokeWidth="1.2"
          />
        </>
      )}
      {variant === 'research' && (
        <>
          <circle cx="146" cy="102" r="42" stroke={stroke} strokeWidth="1.8" />
          <circle cx="146" cy="102" r="22" stroke={accent} strokeWidth="1.4" strokeDasharray="3 3" />
          <path d="M177 133L216 172" stroke={stroke} strokeWidth="3" strokeLinecap="round" />
          <rect x="82" y="52" width="38" height="8" rx="4" fill={accent} fillOpacity="0.6" />
        </>
      )}
      {variant === 'product' && (
        <>
          <rect x="74" y="44" width="172" height="132" rx="10" stroke={stroke} strokeWidth="1.6" />
          <path d="M74 74H246" stroke={stroke} strokeWidth="1.2" />
          <circle cx="92" cy="59" r="4" fill={accent} />
          <circle cx="106" cy="59" r="4" fill={stroke} fillOpacity="0.5" />
          <rect x="94" y="92" width="76" height="10" rx="3" fill={stroke} fillOpacity="0.8" />
          <rect x="94" y="112" width="128" height="8" rx="3" fill={stroke} fillOpacity="0.35" />
          <rect x="94" y="128" width="104" height="8" rx="3" fill={stroke} fillOpacity="0.35" />
          <rect x="94" y="146" width="54" height="14" rx="4" stroke={accent} strokeWidth="1.4" />
        </>
      )}
      {variant === 'marketing' && (
        <>
          <path
            d="M68 152L118 114L158 132L214 74L252 86"
            stroke={stroke}
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="118" cy="114" r="5" fill={accent} />
          <circle cx="158" cy="132" r="5" fill={stroke} />
          <circle cx="214" cy="74" r="7" fill={accent} />
          <rect x="184" y="42" width="68" height="22" rx="11" stroke={stroke} strokeWidth="1.3" />
        </>
      )}
      {variant === 'approval' && (
        <>
          <path
            d="M160 42L216 66V114C216 150 191 176 160 186C129 176 104 150 104 114V66L160 42Z"
            stroke={stroke}
            strokeWidth="1.8"
          />
          <path
            d="M138 114L153 129L184 96"
            stroke={accent}
            strokeWidth="2.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </>
      )}
    </svg>
  );
}
