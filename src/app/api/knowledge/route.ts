import { NextResponse } from 'next/server';
import { z } from 'zod';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { generateEmbeddingWithFallback } from '@/lib/ai';
import { computeContentHash, splitIntoChunks } from '@/lib/knowledge/chunker';

const CreateKnowledgeSchema = z.object({
  organizationId: z.string().uuid(),
  projectId: z.string().uuid().nullable().optional(),
  title: z.string().trim().min(2).max(180),
  itemType: z.enum(['note', 'decision', 'url', 'meeting']).default('note'),
  status: z
    .enum(['approved_fact', 'imported_source', 'ai_suggestion'])
    .default('approved_fact'),
  sourceName: z.string().trim().max(240).optional(),
  url: z.string().url().optional(),
  contentText: z.string().max(40000).default(''),
});

function isSafePublicUrl(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return false;
    const host = parsed.hostname.toLowerCase();
    if (
      host === 'localhost' ||
      host.endsWith('.local') ||
      host.startsWith('127.') ||
      host.startsWith('10.') ||
      host.startsWith('192.168.') ||
      host.startsWith('169.254.') ||
      /^172\.(1[6-9]|2\d|3[0-1])\./.test(host) ||
      host === '0.0.0.0' ||
      host === '::1'
    ) {
      return false;
    }
    return true;
  } catch {
    return false;
  }
}

async function safelyExtractUrlText(url: string): Promise<string> {
  if (!isSafePublicUrl(url)) {
    throw new Error('Only public HTTP/HTTPS URLs are permitted for ingestion.');
  }

  const res = await fetch(url, {
    headers: { 'User-Agent': 'AgencyOS-KnowledgeIngestor/1.0' },
    signal: AbortSignal.timeout(10000),
  });

  if (!res.ok) {
    throw new Error(`URL returned HTTP ${res.status}`);
  }

  const html = (await res.text()).slice(0, 120000);
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 20000);
}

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
  const q = searchParams.get('q')?.trim();
  const status = searchParams.get('status');

  let query = supabase
    .from('knowledge_items')
    .select('*')
    .order('updated_at', { ascending: false })
    .limit(60);

  if (organizationId) query = query.eq('organization_id', organizationId);
  if (status && status !== 'all') query = query.eq('status', status);
  if (q) query = query.or(`title.ilike.%${q}%,content_text.ilike.%${q}%`);

  const { data, error } = await query;
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ items: data ?? [] });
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
  const parsed = CreateKnowledgeSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || 'Invalid knowledge item' },
      { status: 400 }
    );
  }

  let extractedText = parsed.data.contentText.trim();
  let sourceName = parsed.data.sourceName?.trim() || null;

  if (parsed.data.itemType === 'url' && parsed.data.url) {
    sourceName = parsed.data.url;
    if (!extractedText) {
      try {
        extractedText = await safelyExtractUrlText(parsed.data.url);
      } catch (err) {
        return NextResponse.json(
          {
            error:
              err instanceof Error
                ? `URL ingestion failed: ${err.message}`
                : 'Failed to ingest URL',
          },
          { status: 400 }
        );
      }
    }
  }

  if (extractedText.length < 4) {
    return NextResponse.json(
      { error: 'Knowledge content cannot be empty.' },
      { status: 400 }
    );
  }

  const contentHash = computeContentHash(extractedText);

  // Deduplicate identical content hash within same organization
  const { data: existing } = await supabase
    .from('knowledge_items')
    .select('*')
    .eq('organization_id', parsed.data.organizationId)
    .eq('content_hash', contentHash)
    .maybeSingle();

  if (existing) {
    return NextResponse.json({ item: existing, deduplicated: true });
  }

  const { data: item, error } = await supabase
    .from('knowledge_items')
    .insert({
      organization_id: parsed.data.organizationId,
      project_id: parsed.data.projectId ?? null,
      title: parsed.data.title,
      item_type: parsed.data.itemType,
      source_name: sourceName,
      content_text: extractedText,
      content_hash: contentHash,
      extraction_status: 'ready',
      status: parsed.data.status,
      created_by: user.id,
    })
    .select('*')
    .single();

  if (error || !item) {
    return NextResponse.json(
      { error: error?.message || 'Failed to save knowledge item' },
      { status: 500 }
    );
  }

  // Split into bounded chunks & embed up to first 6 chunks if embedding provider is configured
  const chunks = splitIntoChunks(extractedText);
  if (chunks.length > 0) {
    const chunkRows = await Promise.all(
      chunks.map(async (chunk, idx) => {
        let embedding: number[] | null = null;
        if (idx < 6) {
          const embRes = await generateEmbeddingWithFallback(chunk.content).catch(() => null);
          embedding = embRes?.embedding ?? null;
        }
        return {
          knowledge_item_id: item.id,
          organization_id: parsed.data.organizationId,
          chunk_index: chunk.index,
          content: chunk.content,
          content_hash: chunk.contentHash,
          embedding,
          metadata_json: { title: item.title, item_type: item.item_type },
        };
      })
    );

    await supabase.from('knowledge_chunks').insert(chunkRows);
  }

  await supabase.from('activity_logs').insert({
    organization_id: parsed.data.organizationId,
    event_type: 'knowledge_added',
    message: `Added ${parsed.data.itemType} "${parsed.data.title}" to Company Brain (${chunks.length} chunks).`,
  });

  return NextResponse.json({ item }, { status: 201 });
}
