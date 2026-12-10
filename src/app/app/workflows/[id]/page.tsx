import React from 'react';
import { notFound } from 'next/navigation';
import { WorkflowDetailClient } from '@/components/workflows/workflow-detail-client';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import type {
  ActivityLog,
  ApprovalItem,
  Deliverable,
  Workflow,
  WorkflowTask,
} from '@/types/database';

export default async function WorkflowDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    notFound();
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

  if (!wfRes.data) {
    notFound();
  }

  return (
    <WorkflowDetailClient
      initialWorkflow={wfRes.data as Workflow}
      initialTasks={(tasksRes.data as WorkflowTask[] | null) ?? []}
      initialDeliverables={(deliverablesRes.data as Deliverable[] | null) ?? []}
      initialApprovals={(approvalsRes.data as ApprovalItem[] | null) ?? []}
      initialLogs={(logsRes.data as ActivityLog[] | null) ?? []}
    />
  );
}
