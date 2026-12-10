import { NextResponse } from 'next/server';
import { z } from 'zod';
import { createSupabaseServerClient } from '@/lib/supabase/server';

const UpdateAgentSchema = z.object({
  instructions: z.string().min(10).max(4000).optional(),
  provider: z.enum(['auto', 'gemini', 'openai', 'anthropic']).optional(),
  model: z.string().min(2).max(80).optional(),
  maxOutputTokens: z.number().int().min(256).max(8192).optional(),
  isEnabled: z.boolean().optional(),
});

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json({ error: 'Supabase is not configured' }, { status: 503 });
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: 'Authentication required' }, { status: 401 });
  }

  const body = await request.json().catch(() => null);
  const parsed = UpdateAgentSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid agent configuration' }, { status: 400 });
  }

  const updates: Record<string, unknown> = {};
  if (parsed.data.instructions !== undefined) updates.instructions = parsed.data.instructions;
  if (parsed.data.provider !== undefined) updates.provider = parsed.data.provider;
  if (parsed.data.model !== undefined) updates.model = parsed.data.model;
  if (parsed.data.maxOutputTokens !== undefined)
    updates.max_output_tokens = parsed.data.maxOutputTokens;
  if (parsed.data.isEnabled !== undefined) updates.is_enabled = parsed.data.isEnabled;

  const { data, error } = await supabase
    .from('agents')
    .update(updates)
    .eq('id', id)
    .select('*')
    .single();

  if (error || !data) {
    return NextResponse.json({ error: error?.message || 'Update failed' }, { status: 500 });
  }

  return NextResponse.json({ agent: data });
}
