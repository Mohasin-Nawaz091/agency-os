import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { z } from 'zod';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { ACTIVE_ORG_COOKIE } from '@/lib/workspace';

const SwitchSchema = z.object({
  organizationId: z.string().uuid(),
});

export async function POST(request: Request) {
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
  const parsed = SwitchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Valid organizationId required' }, { status: 400 });
  }

  // Verify user is actually a member of this organization via RLS
  const { data: membership, error } = await supabase
    .from('organization_members')
    .select('organization_id, role')
    .eq('organization_id', parsed.data.organizationId)
    .eq('user_id', user.id)
    .maybeSingle();

  if (error || !membership) {
    return NextResponse.json(
      { error: 'You do not have access to this organization workspace' },
      { status: 403 }
    );
  }

  const cookieStore = await cookies();
  cookieStore.set(ACTIVE_ORG_COOKIE, parsed.data.organizationId, {
    path: '/',
    httpOnly: true,
    sameSite: 'lax',
    maxAge: 60 * 60 * 24 * 90,
  });

  return NextResponse.json({ ok: true, organizationId: parsed.data.organizationId });
}
