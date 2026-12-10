import { NextResponse } from 'next/server';
import { z } from 'zod';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { computeContentHash, splitIntoChunks } from '@/lib/knowledge/chunker';

const PatchKnowledgeSchema = z.object({
  title: z.string().trim().min(2).max(180).optional(),
  contentText: z.string().min(2).max(40000).optional(),
  status: z
    .enum(['approved_fact', 'imported_source', 'ai_suggestion', 'archived'])
    .optional(),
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
  const parsed = PatchKnowledgeSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid update fields' }, { status: 400 });
  }

  const { data: existing } = await supabase
    .from('knowledge_items')
    .select('*')
    .eq('id', id)
    .maybeSingle();

  if (!existing) {
    return NextResponse.json({ error: 'Knowledge item not found' }, { status: 404 });
  }

  const updates: Record<string, unknown> = {};
  if (parsed.data.title) updates.title = parsed.data.title;
  if (parsed.data.status) updates.status = parsed.data.status;

  let rechunkNeeded = false;
  if (parsed.data.contentText) {
    const newHash = computeContentHash(parsed.data.contentText);
    if (newHash !== existing.content_hash) {
      updates.content_text = parsed.data.contentText;
      updates.content_hash = newHash;
      rechunkNeeded = true;
    }
  }

  const { data: updated, error } = await supabase
    .from('knowledge_items')
    .update(updates)
    .eq('id', id)
    .select('*')
    .single();

  if (error || !updated) {
    return NextResponse.json(
      { error: error?.message || 'Failed to update knowledge item' },
      { status: 500 }
    );
  }

  if (rechunkNeeded && parsed.data.contentText) {
    await supabase.from('knowledge_chunks').delete().eq('knowledge_item_id', id);
    const chunks = splitIntoChunks(parsed.data.contentText);
    if (chunks.length > 0) {
      await supabase.from('knowledge_chunks').insert(
        chunks.map((c) => ({
          knowledge_item_id: id,
          organization_id: existing.organization_id,
          chunk_index: c.index,
          content: c.content,
          content_hash: c.contentHash,
          metadata_json: { title: updated.title },
        }))
      );
    }
  }

  return NextResponse.json({ item: updated });
}

export async function DELETE(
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

  const { data: existing } = await supabase
    .from('knowledge_items')
    .select('id, storage_path')
    .eq('id', id)
    .maybeSingle();

  if (existing?.storage_path) {
    await supabase.storage.from('company-files').remove([existing.storage_path]);
  }

  const { error } = await supabase.from('knowledge_items').delete().eq('id', id);
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}
