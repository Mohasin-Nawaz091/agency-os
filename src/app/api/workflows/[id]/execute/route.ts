import { NextResponse } from 'next/server';
import { z } from 'zod';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { executeWorkflowTasks } from '@/lib/workflows/engine';

export const maxDuration = 60;

const ExecuteOptionsSchema = z
  .object({
    retryFailedTasks: z.boolean().default(true),
    simulateFailureForProvider: z.enum(['gemini', 'openai', 'anthropic']).optional(),
  })
  .optional();

export async function POST(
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

  const rawBody = await request.json().catch(() => ({}));
  const parsed = ExecuteOptionsSchema.safeParse(rawBody);

  try {
    const result = await executeWorkflowTasks({
      supabase,
      workflowId: id,
      userId: user.id,
      retryFailedTasks: parsed.success ? parsed.data?.retryFailedTasks ?? true : true,
      simulateFailureForProvider: parsed.success
        ? parsed.data?.simulateFailureForProvider
        : undefined,
    });

    return NextResponse.json(result);
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Workflow execution failed' },
      { status: 500 }
    );
  }
}
