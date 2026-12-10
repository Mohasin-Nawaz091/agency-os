import { NextResponse } from 'next/server';
import { z } from 'zod';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { buildCompactCompanySummary } from '@/lib/company-profile';

const UpdateProfileSchema = z.object({
  organizationId: z.string().uuid(),
  description: z.string().max(2000).default(''),
  industry: z.string().max(200).default(''),
  services: z.string().max(1500).default(''),
  target_audience: z.string().max(1500).default(''),
  brand_voice: z.string().max(1000).default(''),
  goals: z.string().max(1500).default(''),
});

export async function PUT(request: Request) {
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
  const parsed = UpdateProfileSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || 'Invalid company profile payload' },
      { status: 400 }
    );
  }

  const { organizationId, ...fields } = parsed.data;

  const { data: org } = await supabase
    .from('organizations')
    .select('id, name')
    .eq('id', organizationId)
    .maybeSingle();

  if (!org) {
    return NextResponse.json({ error: 'Organization not found or access denied' }, { status: 403 });
  }

  const compact_summary = buildCompactCompanySummary(org.name, fields);

  const { data, error } = await supabase
    .from('company_profiles')
    .upsert(
      {
        organization_id: organizationId,
        ...fields,
        compact_summary,
      },
      { onConflict: 'organization_id' }
    )
    .select('*')
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  await supabase.from('activity_logs').insert({
    organization_id: organizationId,
    event_type: 'company_profile_updated',
    message: 'Updated Company Brain core profile and cached compact summary.',
  });

  return NextResponse.json({ profile: data });
}
