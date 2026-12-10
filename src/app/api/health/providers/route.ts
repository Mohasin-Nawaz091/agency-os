import { NextResponse } from 'next/server';
import { z } from 'zod';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { generateText, getProviderHealth } from '@/lib/ai';
import { isSupabaseConfigured } from '@/lib/env';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const probe = searchParams.get('probe') === '1';

  // Require authenticated session when running a live external probe
  if (probe && isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    if (supabase) {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) {
        return NextResponse.json({ error: 'Authentication required for live probe' }, { status: 401 });
      }
    }
  }

  const providers = await getProviderHealth(probe);
  return NextResponse.json({
    supabaseConfigured: isSupabaseConfigured(),
    providers,
  });
}

const FailoverDiagnosticSchema = z.object({
  simulateFailureOn: z.enum(['gemini', 'openai', 'anthropic']).optional(),
});

/**
 * Allows workspace admins to test live provider failover safely without
 * exposing API keys or altering environment variables.
 */
export async function POST(request: Request) {
  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    if (supabase) {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) {
        return NextResponse.json({ error: 'Authentication required' }, { status: 401 });
      }
    }
  }

  const body = await request.json().catch(() => ({}));
  const parsed = FailoverDiagnosticSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid diagnostic parameters' }, { status: 400 });
  }

  try {
    const result = await generateText({
      systemInstruction: 'You are the AGENCY OS health monitor. Reply in one concise sentence.',
      prompt: 'Confirm provider routing and failover readiness.',
      executionMode: 'economical',
      maxOutputTokens: 60,
      temperature: 0,
      simulateFailureForProvider: parsed.data.simulateFailureOn,
    });

    return NextResponse.json({
      ok: true,
      provider: result.provider,
      model: result.model,
      response: result.text,
      usage: result.usage,
    });
  } catch (err) {
    return NextResponse.json(
      {
        ok: false,
        error: err instanceof Error ? err.message : 'Failover test failed',
      },
      { status: 502 }
    );
  }
}
