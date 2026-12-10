import { NextResponse } from 'next/server';
import { createSupabaseServerClient } from '@/lib/supabase/server';

export async function POST(
  _request: Request,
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

  const { data: wf, error } = await supabase
    .from('workflows')
    .update({ status: 'cancelled' })
    .eq('id', id)
    .select('*')
    .single();

  if (error || !wf) {
    return NextResponse.json({ error: error?.message || 'Workflow not found' }, { status: 404 });
  }

  await supabase
    .from('workflow_tasks')
    .update({ status: 'cancelled' })
    .eq('workflow_id', id)
    .in('status', ['queued', 'running']);

  await supabase.from('activity_logs').insert({
    organization_id: wf.organization_id,
    workflow_id: id,
    event_type: 'workflow_cancelled',
    message: 'Workflow cancelled by user. Completed outputs remain preserved.',
  });

  return NextResponse.json({ workflow: wf });
}
