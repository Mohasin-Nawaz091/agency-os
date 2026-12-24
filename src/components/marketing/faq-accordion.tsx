'use client';

import React, { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface FAQEntry {
  question: string;
  answer: string;
}

export function FAQAccordion({ items }: { items: FAQEntry[] }) {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <div className="max-w-[800px] mx-auto px-4 space-y-3">
      {items.map((item, idx) => {
        const isOpen = openIndex === idx;
        return (
          <div
            key={item.question}
            className={cn(
              'rounded-xl border bg-[#04030c] transition-colors',
              isOpen
                ? 'border-[#7a66ff]/70 shadow-[0_14px_40px_-22px_rgba(64,38,236,0.75)]'
                : 'border-[#c9c6ff]/15 hover:border-[#7a66ff]/45'
            )}
          >
            <h3>
              <button
                type="button"
                aria-expanded={isOpen}
                onClick={() => setOpenIndex(isOpen ? null : idx)}
                className="w-full px-5 py-4 text-left flex items-center justify-between gap-4 text-sm sm:text-base font-medium text-white"
              >
                <span>{item.question}</span>
                <ChevronDown
                  className={cn(
                    'w-5 h-5 text-[#c9c6ff] shrink-0 transition-transform duration-300',
                    isOpen && 'rotate-180'
                  )}
                />
              </button>
            </h3>
            <div
              className={cn(
                'grid transition-[grid-template-rows] duration-300 ease-out',
                isOpen ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'
              )}
            >
              <div className="overflow-hidden">
                <p className="px-5 pb-5 text-sm text-white/68 leading-relaxed">{item.answer}</p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
