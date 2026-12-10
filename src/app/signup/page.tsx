'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { AlertCircle, ArrowRight, CheckCircle2, Loader2 } from 'lucide-react';
import { createSupabaseBrowserClient } from '@/lib/supabase/client';
import { isSupabaseConfigured } from '@/lib/env';
import { slugify } from '@/lib/utils';

export default function SignupPage() {
  const router = useRouter();
  const supabaseReady = isSupabaseConfigured();

  const [fullName, setFullName] = useState('');
  const [organizationName, setOrganizationName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [checkEmailNotice, setCheckEmailNotice] = useState(false);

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

    if (organizationName.trim().length < 2) {
      setError('Please enter an organization or agency name (at least 2 characters).');
      return;
    }

    setLoading(true);
    try {
      const redirectOrigin =
        typeof window !== 'undefined' ? window.location.origin : 'http://localhost:3000';

      const { data, error: signUpError } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: {
          emailRedirectTo: `${redirectOrigin}/auth/callback`,
          data: {
            full_name: fullName.trim(),
            initial_organization_name: organizationName.trim(),
          },
        },
      });

      if (signUpError) {
        setError(signUpError.message);
        return;
      }

      if (data.session) {
        // Session is active immediately — bootstrap initial workspace via RPC
        await fetch('/api/organizations', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name: organizationName.trim(),
            slug: slugify(organizationName.trim()),
          }),
        });
        router.push('/app');
        router.refresh();
        return;
      }

      setCheckEmailNotice(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to create account');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-canvas flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-sm">
        <div className="mb-6">
          <Link href="/" className="inline-flex items-center gap-2 mb-5">
            <div className="w-7 h-7 rounded-md bg-ink text-white flex items-center justify-center text-xs font-semibold">
              AO
            </div>
            <span className="font-semibold text-sm text-ink">AGENCY OS</span>
          </Link>
          <h1 className="text-xl font-semibold tracking-tight text-ink">
            Create your agency workspace
          </h1>
          <p className="text-xs text-ink-secondary mt-1">
            Initialize your isolated Company Brain and four specialist AI roles.
          </p>
        </div>

        {!supabaseReady && (
          <div className="mb-4 p-3 rounded-md border border-amber-200 bg-amber-50 text-xs text-amber-900">
            <strong>Configuration Notice:</strong> Add{' '}
            <code className="font-mono">NEXT_PUBLIC_SUPABASE_URL</code> and{' '}
            <code className="font-mono">NEXT_PUBLIC_SUPABASE_ANON_KEY</code> to{' '}
            <code className="font-mono">.env.local</code> to enable account registration.
          </div>
        )}

        {checkEmailNotice ? (
          <div className="p-4 rounded-lg border border-emerald-200 bg-emerald-50/70 space-y-2">
            <div className="flex items-center gap-2 text-emerald-800 text-xs font-semibold">
              <CheckCircle2 className="w-4 h-4" />
              Confirm your email address
            </div>
            <p className="text-xs text-emerald-900/80 leading-relaxed">
              We sent a verification link to <strong>{email}</strong>. After confirming, your
              workspace <strong>{organizationName}</strong> will initialize automatically when you
              sign in.
            </p>
            <Link
              href="/login"
              className="inline-block pt-1 text-xs font-medium text-accent hover:underline"
            >
              Proceed to sign in →
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-3.5">
            {error && (
              <div
                role="alert"
                className="p-3 rounded-md border border-red-200 bg-red-50/70 text-xs text-red-700 flex items-start gap-2"
              >
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            <div>
              <label htmlFor="fullName" className="block text-xs font-medium text-ink mb-1">
                Your Name
              </label>
              <input
                id="fullName"
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Sara Ahmed"
                className="w-full rounded-md border border-line bg-canvas px-3 py-2 text-sm text-ink placeholder:text-ink-muted focus:border-accent"
              />
            </div>

            <div>
              <label htmlFor="orgName" className="block text-xs font-medium text-ink mb-1">
                Organization / Agency Name
              </label>
              <input
                id="orgName"
                type="text"
                required
                minLength={2}
                value={organizationName}
                onChange={(e) => setOrganizationName(e.target.value)}
                placeholder="Apex Digital Studio"
                className="w-full rounded-md border border-line bg-canvas px-3 py-2 text-sm text-ink placeholder:text-ink-muted focus:border-accent"
              />
            </div>

            <div>
              <label htmlFor="signupEmail" className="block text-xs font-medium text-ink mb-1">
                Work Email
              </label>
              <input
                id="signupEmail"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="sara@apexstudio.io"
                className="w-full rounded-md border border-line bg-canvas px-3 py-2 text-sm text-ink placeholder:text-ink-muted focus:border-accent"
              />
            </div>

            <div>
              <label htmlFor="signupPassword" className="block text-xs font-medium text-ink mb-1">
                Password
              </label>
              <input
                id="signupPassword"
                type="password"
                required
                minLength={8}
                autoComplete="new-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimum 8 characters"
                className="w-full rounded-md border border-line bg-canvas px-3 py-2 text-sm text-ink placeholder:text-ink-muted focus:border-accent"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2 rounded-md bg-accent text-white text-xs font-semibold hover:bg-accent-hover disabled:opacity-50 transition-colors"
            >
              {loading ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  Creating workspace…
                </>
              ) : (
                <>
                  Create account &amp; workspace
                  <ArrowRight className="w-3.5 h-3.5" />
                </>
              )}
            </button>
          </form>
        )}

        <p className="mt-5 text-xs text-ink-secondary text-center">
          Already have an account?{' '}
          <Link href="/login" className="font-medium text-accent hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
