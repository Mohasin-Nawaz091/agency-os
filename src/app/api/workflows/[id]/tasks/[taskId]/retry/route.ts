import { NextResponse } from 'next/server';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { executeWorkflowTasks } from '@/lib/workflows/engine';

export const maxDuration = 60;

export async function POST(
  _request: Request,
  context: { params: Promise<{ id: string; taskId: string }> }
) {
  const { id, taskId } = await context.params;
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

  try {
    const result = await executeWorkflowTasks({
      supabase,
      workflowId: id,
      userId: user.id,
      retryFailedTasks: false,
      onlyTaskId: taskId,
    });

    return NextResponse.json(result);
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Task retry failed' },
      { status: 500 }
    );
  }
}
