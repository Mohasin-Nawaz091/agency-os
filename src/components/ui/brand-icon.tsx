import React from 'react';
import Image from 'next/image';
import { cn } from '@/lib/utils';

export interface BrandIconProps {
  size?: 'xs' | 'sm' | 'md' | 'lg';
  surface?: 'light' | 'dark';
  className?: string;
}

const SIZE_MAP = {
  xs: { container: 'w-6 h-6 rounded p-0.5', px: 20 },
  sm: { container: 'w-7 h-7 rounded-md p-0.5', px: 24 },
  md: { container: 'w-8 h-8 rounded-lg p-1', px: 28 },
  lg: { container: 'w-9 h-9 rounded-lg p-1', px: 32 },
} as const;

export function BrandIcon({
  size = 'sm',
  surface = 'light',
  className,
}: BrandIconProps) {
  const dims = SIZE_MAP[size];

  return (
    <span
      className={cn(
        'inline-flex items-center justify-center shrink-0 overflow-hidden',
        surface === 'dark'
          ? 'bg-white/95 ring-1 ring-[#c9c6ff]/30 shadow-[0_0_24px_rgba(64,38,236,0.45)]'
          : 'bg-white border border-line shadow-subtle',
        dims.container,
        className
      )}
    >
      <Image
        src="/icon.png"
        alt="AGENCY OS"
        width={dims.px}
        height={dims.px}
        className="w-full h-full object-contain"
        priority
      />
    </span>
  );
}
