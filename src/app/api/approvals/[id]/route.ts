import { NextResponse } from 'next/server';
import { z } from 'zod';
import { createSupabaseServerClient } from '@/lib/supabase/server';

const ReviewApprovalSchema = z.object({
  status: z.enum(['approved', 'rejected']),
  reviewerNotes: z.string().max(1000).optional(),
  updatedSummary: z.string().max(2000).optional(),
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
  const parsed = ReviewApprovalSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid approval decision' }, { status: 400 });
  }

  const { data: existing } = await supabase
    .from('approvals')
    .select('*')
    .eq('id', id)
    .maybeSingle();

  if (!existing) {
    return NextResponse.json({ error: 'Approval item not found' }, { status: 404 });
  }

  const nextPayload = {
    ...(existing.action_payload || {}),
    ...(parsed.data.updatedSummary ? { summary: parsed.data.updatedSummary } : {}),
    reviewed_by_email: user.email,
  };

  const { data: updated, error } = await supabase
    .from('approvals')
    .update({
      status: parsed.data.status,
      reviewer_notes: parsed.data.reviewerNotes ?? null,
      action_payload: nextPayload,
      reviewed_by: user.id,
      reviewed_at: new Date().toISOString(),
    })
    .eq('id', id)
    .select('*')
    .single();

  if (error || !updated) {
    return NextResponse.json(
      { error: error?.message || 'Approval update failed' },
      { status: 500 }
    );
  }

  // Sync linked deliverable and task status
  if (existing.deliverable_id) {
    await supabase
      .from('deliverables')
      .update({ status: parsed.data.status })
      .eq('id', existing.deliverable_id);
  }

  if (existing.task_id && parsed.data.status === 'approved') {
    await supabase
      .from('workflow_tasks')
      .update({ status: 'completed' })
      .eq('id', existing.task_id);
  }

  if (existing.workflow_id) {
    const { count: remainingPending } = await supabase
      .from('approvals')
      .select('id', { count: 'exact', head: true })
      .eq('workflow_id', existing.workflow_id)
      .eq('status', 'pending');

    if ((remainingPending ?? 0) === 0) {
      await supabase
        .from('workflows')
        .update({ status: 'completed', completed_at: new Date().toISOString() })
        .eq('id', existing.workflow_id)
        .eq('status', 'waiting_approval');
    }
  }

  await supabase.from('activity_logs').insert({
    organization_id: existing.organization_id,
    workflow_id: existing.workflow_id,
    task_id: existing.task_id,
    event_type: `approval_${parsed.data.status}`,
    message: `${user.email || 'Founder'} ${parsed.data.status} "${existing.title}".`,
  });

  return NextResponse.json({ approval: updated });
}
