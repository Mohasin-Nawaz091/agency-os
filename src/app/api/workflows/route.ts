import { NextResponse } from 'next/server';
import { z } from 'zod';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { createAndPlanWorkflow } from '@/lib/workflows/engine';

const CreateWorkflowSchema = z.object({
  organizationId: z.string().uuid(),
  projectId: z.string().uuid().nullable().optional(),
  userRequest: z.string().trim().min(10, 'Objective must be at least 10 characters').max(5000),
  executionMode: z.enum(['economical', 'quality']).default('economical'),
  idempotencyKey: z.string().trim().min(6).max(160),
});

export async function GET(request: Request) {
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

  const { searchParams } = new URL(request.url);
  const organizationId = searchParams.get('organizationId');
  const limit = Math.min(Number(searchParams.get('limit') || 25), 50);

  let query = supabase
    .from('workflows')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(limit);

  if (organizationId) {
    query = query.eq('organization_id', organizationId);
  }

  const { data, error } = await query;
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ workflows: data ?? [] });
}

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
  const parsed = CreateWorkflowSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || 'Invalid workflow request' },
      { status: 400 }
    );
  }

  try {
    const result = await createAndPlanWorkflow({
      supabase,
      organizationId: parsed.data.organizationId,
      projectId: parsed.data.projectId ?? null,
      userId: user.id,
      userRequest: parsed.data.userRequest,
      executionMode: parsed.data.executionMode,
      idempotencyKey: parsed.data.idempotencyKey,
    });

    return NextResponse.json(result, { status: result.deduplicated ? 200 : 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to create workflow' },
      { status: 500 }
    );
  }
}
