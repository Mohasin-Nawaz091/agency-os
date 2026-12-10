import { NextResponse } from 'next/server';
import { createSupabaseServerClient } from '@/lib/supabase/server';

export async function GET(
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

  const [wfRes, tasksRes, deliverablesRes, approvalsRes, logsRes] = await Promise.all([
    supabase.from('workflows').select('*').eq('id', id).maybeSingle(),
    supabase
      .from('workflow_tasks')
      .select('*')
      .eq('workflow_id', id)
      .order('created_at', { ascending: true }),
    supabase
      .from('deliverables')
      .select('*')
      .eq('workflow_id', id)
      .order('created_at', { ascending: true }),
    supabase
      .from('approvals')
      .select('*')
      .eq('workflow_id', id)
      .order('created_at', { ascending: false }),
    supabase
      .from('activity_logs')
      .select('*')
      .eq('workflow_id', id)
      .order('created_at', { ascending: false })
      .limit(30),
  ]);

  if (wfRes.error || !wfRes.data) {
    return NextResponse.json({ error: 'Workflow not found' }, { status: 404 });
  }

  return NextResponse.json({
    workflow: wfRes.data,
    tasks: tasksRes.data ?? [],
    deliverables: deliverablesRes.data ?? [],
    approvals: approvalsRes.data ?? [],
    activityLogs: logsRes.data ?? [],
  });
}
