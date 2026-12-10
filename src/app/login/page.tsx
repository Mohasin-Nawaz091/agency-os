'use client';

import React, { Suspense, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { AlertCircle, ArrowRight, Loader2 } from 'lucide-react';
import { createSupabaseBrowserClient } from '@/lib/supabase/client';
import { isSupabaseConfigured } from '@/lib/env';

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextPath = searchParams.get('next') || '/app';
  const supabaseReady = isSupabaseConfigured();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(
    searchParams.get('error') ? 'Authentication callback failed. Please sign in again.' : null
  );

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    const supabase = createSupabaseBrowserClient();
    if (!supabase) {
      setError(
        'Supabase environment variables (NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY) are not configured yet.'
      );
      return;
    }

    setLoading(true);
    try {
      const { error: signInError } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (signInError) {
        setError(signInError.message);
        return;
      }

      router.push(nextPath.startsWith('/') ? nextPath : '/app');
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to sign in');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="w-full max-w-sm">
      <div className="mb-6">
        <Link href="/" className="inline-flex items-center gap-2 mb-5">
          <div className="w-7 h-7 rounded-md bg-ink text-white flex items-center justify-center text-xs font-semibold">
            AO
          </div>
          <span className="font-semibold text-sm text-ink">AGENCY OS</span>
        </Link>
        <h1 className="text-xl font-semibold tracking-tight text-ink">Sign in to your workspace</h1>
        <p className="text-xs text-ink-secondary mt-1">
          Access your persistent Company Brain and AI workforce.
        </p>
      </div>

      {!supabaseReady && (
        <div className="mb-4 p-3 rounded-md border border-amber-200 bg-amber-50 text-xs text-amber-900">
          <strong>Configuration Notice:</strong> Add{' '}
          <code className="font-mono">NEXT_PUBLIC_SUPABASE_URL</code> and{' '}
          <code className="font-mono">NEXT_PUBLIC_SUPABASE_ANON_KEY</code> to{' '}
          <code className="font-mono">.env.local</code> to enable authentication. You can still{' '}
          <Link href="/app" className="underline font-medium">
            inspect the workspace shell
          </Link>
          .
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="mb-4 p-3 rounded-md border border-red-200 bg-red-50/70 text-xs text-red-700 flex items-start gap-2"
        >
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="email" className="block text-xs font-medium text-ink mb-1">
            Work Email
          </label>
          <input
            id="email"
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="founder@company.com"
            className="w-full rounded-md border border-line bg-canvas px-3 py-2 text-sm text-ink placeholder:text-ink-muted focus:border-accent"
          />
        </div>

        <div>
          <label htmlFor="password" className="block text-xs font-medium text-ink mb-1">
            Password
          </label>
          <input
            id="password"
            type="password"
            required
            minLength={6}
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            className="w-full rounded-md border border-line bg-canvas px-3 py-2 text-sm text-ink placeholder:text-ink-muted focus:border-accent"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full inline-flex items-center justify-center gap-2 px-4 py-2 rounded-md bg-ink text-white text-xs font-semibold hover:bg-ink/90 disabled:opacity-50 transition-colors"
        >
          {loading ? (
            <>
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
              Signing in…
            </>
          ) : (
            <>
              Sign in
              <ArrowRight className="w-3.5 h-3.5" />
            </>
          )}
        </button>
      </form>

      <p className="mt-5 text-xs text-ink-secondary text-center">
        New to AGENCY OS?{' '}
        <Link href="/signup" className="font-medium text-accent hover:underline">
          Create an organization account
        </Link>
      </p>
    </div>
  );
}

export default function LoginPage() {
  return (
    <div className="min-h-screen bg-canvas flex items-center justify-center px-4 py-12">
      <Suspense fallback={<div className="text-xs text-ink-muted">Loading sign-in…</div>}>
        <LoginForm />
      </Suspense>
    </div>
  );
}
