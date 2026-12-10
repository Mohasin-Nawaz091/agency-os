import React from 'react';
import Link from 'next/link';
import { AlertCircle, CheckCircle2, KeyRound, Database } from 'lucide-react';

interface SetupBannerProps {
  supabaseConfigured: boolean;
  configuredProviders: string[];
  compact?: boolean;
}

export function SetupBanner({
  supabaseConfigured,
  configuredProviders,
  compact = false,
}: SetupBannerProps) {
  const aiReady = configuredProviders.length > 0;
  if (supabaseConfigured && aiReady) return null;

  return (
    <div className="border border-amber-200 bg-amber-50/70 rounded-lg p-4 mb-6">
      <div className="flex items-start gap-3">
        <AlertCircle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
        <div className="flex-1 min-w-0">
          <h3 className="text-xs font-semibold text-amber-950">
            Environment Configuration Required for Full Live Persistence &amp; AI Execution
          </h3>
          {!compact && (
            <p className="text-xs text-amber-900/80 mt-1 leading-relaxed">
              AGENCY OS never fakes database writes or AI responses. Configure the missing
              server/environment variables in <code className="font-mono">.env.local</code> (or
              Vercel Project Settings) to enable live operations:
            </p>
          )}
          <div className="mt-2.5 flex flex-wrap items-center gap-3 text-xs">
            <span className="inline-flex items-center gap-1.5 px-2 py-1 rounded bg-white border border-amber-200 text-ink">
              <Database className="w-3.5 h-3.5 text-ink-muted" />
              Supabase:{' '}
              {supabaseConfigured ? (
                <strong className="text-emerald-700 inline-flex items-center gap-1">
                  <CheckCircle2 className="w-3 h-3" /> Configured
                </strong>
              ) : (
                <strong className="text-amber-800">
                  Missing NEXT_PUBLIC_SUPABASE_URL / NEXT_PUBLIC_SUPABASE_ANON_KEY
                </strong>
              )}
            </span>

            <span className="inline-flex items-center gap-1.5 px-2 py-1 rounded bg-white border border-amber-200 text-ink">
              <KeyRound className="w-3.5 h-3.5 text-ink-muted" />
              AI Workforce:{' '}
              {aiReady ? (
                <strong className="text-emerald-700 inline-flex items-center gap-1">
                  <CheckCircle2 className="w-3 h-3" /> {configuredProviders.join(', ').toUpperCase()}
                </strong>
              ) : (
                <strong className="text-amber-800">
                  Add GEMINI_API_KEY and/or OPENAI_API_KEY
                </strong>
              )}
            </span>

            <Link
              href="/app/settings"
              className="text-xs font-medium text-accent hover:underline"
            >
              View Diagnostics →
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
