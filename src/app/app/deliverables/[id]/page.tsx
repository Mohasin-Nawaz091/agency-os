import React from 'react';
import { notFound } from 'next/navigation';
import { DeliverableEditorClient } from '@/components/deliverables/deliverable-editor-client';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import type { Deliverable } from '@/types/database';

export default async function DeliverableDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createSupabaseServerClient();
  if (!supabase) notFound();

  const { data } = await supabase
    .from('deliverables')
    .select('*')
    .eq('id', id)
    .maybeSingle();

  if (!data) notFound();

  return <DeliverableEditorClient initialDeliverable={data as Deliverable} />;
}
