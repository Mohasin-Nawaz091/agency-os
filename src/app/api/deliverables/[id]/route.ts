import { NextResponse } from 'next/server';
import { z } from 'zod';
import { createSupabaseServerClient } from '@/lib/supabase/server';

const UpdateDeliverableSchema = z.object({
  title: z.string().trim().min(2).max(200).optional(),
  contentMarkdown: z.string().min(1).max(120000).optional(),
  status: z.enum(['draft', 'in_review', 'approved', 'rejected']).optional(),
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
  const parsed = UpdateDeliverableSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid deliverable fields' }, { status: 400 });
  }

  const updates: Record<string, unknown> = {};
  if (parsed.data.title !== undefined) updates.title = parsed.data.title;
  if (parsed.data.contentMarkdown !== undefined)
    updates.content_markdown = parsed.data.contentMarkdown;
  if (parsed.data.status !== undefined) updates.status = parsed.data.status;

  const { data, error } = await supabase
    .from('deliverables')
    .update(updates)
    .eq('id', id)
    .select('*')
    .single();

  if (error || !data) {
    return NextResponse.json(
      { error: error?.message || 'Deliverable update failed' },
      { status: 500 }
    );
  }

  return NextResponse.json({ deliverable: data });
}
