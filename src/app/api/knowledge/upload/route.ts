import { NextResponse } from 'next/server';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { generateEmbeddingWithFallback } from '@/lib/ai';
import { computeContentHash, splitIntoChunks } from '@/lib/knowledge/chunker';

const MAX_FILE_BYTES = 5 * 1024 * 1024; // 5 MB
const TEXT_MIME_PREFIXES = ['text/'];
const TEXT_EXTENSIONS = ['.txt', '.md', '.markdown', '.csv', '.json', '.tsv', '.yaml', '.yml', '.html'];

function isExtractableTextFile(filename: string, mimeType: string): boolean {
  const lower = filename.toLowerCase();
  return (
    TEXT_MIME_PREFIXES.some((p) => mimeType.startsWith(p)) ||
    mimeType === 'application/json' ||
    TEXT_EXTENSIONS.some((ext) => lower.endsWith(ext))
  );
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

  const formData = await request.formData();
  const file = formData.get('file');
  const organizationId = String(formData.get('organizationId') || '');
  const projectIdRaw = String(formData.get('projectId') || '').trim();
  const titleRaw = String(formData.get('title') || '').trim();

  if (!(file instanceof File)) {
    return NextResponse.json({ error: 'A valid file is required' }, { status: 400 });
  }

  if (!organizationId) {
    return NextResponse.json({ error: 'organizationId is required' }, { status: 400 });
  }

  if (file.size > MAX_FILE_BYTES) {
    return NextResponse.json(
      { error: 'File exceeds the 5 MB upload limit' },
      { status: 400 }
    );
  }

  const arrayBuffer = await file.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);

  let extractedText = '';
  if (isExtractableTextFile(file.name, file.type || '')) {
    extractedText = buffer.toString('utf8').slice(0, 50000);
  } else {
    extractedText = `Uploaded binary file: ${file.name} (${file.type || 'application/octet-stream'}, ${file.size} bytes).`;
  }

  const contentHash = computeContentHash(extractedText || `${file.name}-${file.size}`);
  const safeFileName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
  const itemId = crypto.randomUUID();
  const storagePath = `${organizationId}/${itemId}/${safeFileName}`;

  // Upload to Supabase Storage `company-files` bucket
  const { error: uploadErr } = await supabase.storage
    .from('company-files')
    .upload(storagePath, buffer, {
      contentType: file.type || 'application/octet-stream',
      upsert: false,
    });

  const storedInBucket = !uploadErr;

  const { data: item, error: dbErr } = await supabase
    .from('knowledge_items')
    .insert({
      id: itemId,
      organization_id: organizationId,
      project_id: projectIdRaw || null,
      title: titleRaw || file.name,
      item_type: 'file',
      source_name: file.name,
      storage_path: storedInBucket ? storagePath : null,
      file_size_bytes: file.size,
      mime_type: file.type || 'application/octet-stream',
      content_text: extractedText,
      content_hash: contentHash,
      extraction_status: 'ready',
      status: 'imported_source',
      created_by: user.id,
    })
    .select('*')
    .single();

  if (dbErr || !item) {
    return NextResponse.json(
      { error: dbErr?.message || 'Failed to record uploaded file' },
      { status: 500 }
    );
  }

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
          organization_id: organizationId,
          chunk_index: chunk.index,
          content: chunk.content,
          content_hash: chunk.contentHash,
          embedding,
          metadata_json: { title: item.title, source_name: file.name },
        };
      })
    );
    await supabase.from('knowledge_chunks').insert(chunkRows);
  }

  await supabase.from('activity_logs').insert({
    organization_id: organizationId,
    event_type: 'file_uploaded',
    message: `Uploaded "${file.name}" to Company Brain (${chunks.length} indexed chunks).`,
  });

  return NextResponse.json({
    item,
    storedInBucket,
    storageWarning: uploadErr ? uploadErr.message : null,
  });
}
