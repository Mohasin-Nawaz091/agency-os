import type { SupabaseClient } from '@supabase/supabase-js';
import { generateEmbeddingWithFallback } from '@/lib/ai';
import type {
  KnowledgeItemType,
  KnowledgeSourceRef,
  KnowledgeTrustStatus,
} from '@/types/database';

const STOP_WORDS = new Set([
  'the',
  'and',
  'for',
  'with',
  'that',
  'this',
  'from',
  'into',
  'your',
  'our',
  'are',
  'was',
  'were',
  'will',
  'have',
  'has',
  'had',
  'not',
  'but',
  'can',
  'all',
  'any',
  'about',
  'what',
  'when',
  'where',
  'which',
  'who',
  'how',
  'create',
  'prepare',
  'generate',
  'build',
]);

export function extractQueryKeywords(query: string): string[] {
  return Array.from(
    new Set(
      query
        .toLowerCase()
        .replace(/[^a-z0-9\s-]/g, ' ')
        .split(/\s+/)
        .map((t) => t.trim())
        .filter((t) => t.length >= 3 && !STOP_WORDS.has(t))
    )
  ).slice(0, 14);
}

export function scoreChunkKeywordRelevance(params: {
  queryKeywords: string[];
  title: string;
  content: string;
  trustStatus: KnowledgeTrustStatus;
}): number {
  const { queryKeywords, title, content, trustStatus } = params;
  if (queryKeywords.length === 0) return trustStatus === 'approved_fact' ? 0.35 : 0.2;

  const titleLower = title.toLowerCase();
  const contentLower = content.toLowerCase();

  let matched = 0;
  let titleHits = 0;

  for (const kw of queryKeywords) {
    if (titleLower.includes(kw)) {
      titleHits += 1;
      matched += 1;
    } else if (contentLower.includes(kw)) {
      matched += 1;
    }
  }

  if (matched === 0 && trustStatus !== 'approved_fact') return 0;

  const lexicalScore = matched / queryKeywords.length + titleHits * 0.18;
  const trustBoost =
    trustStatus === 'approved_fact'
      ? 0.25
      : trustStatus === 'imported_source'
        ? 0.1
        : 0;

  return Number((lexicalScore + trustBoost).toFixed(4));
}

export interface RetrieveKnowledgeParams {
  supabase: SupabaseClient;
  organizationId: string;
  projectId?: string | null;
  query: string;
  allowedStatuses?: KnowledgeTrustStatus[];
  maxChunks?: number;
  enableVectorSearch?: boolean;
}

/**
 * Selective hybrid retrieval over Company Brain:
 * 1. Filters by organization_id, optional project_id, and allowed trust statuses (never archived).
 * 2. Scores keyword + metadata relevance first (fast, zero LLM token cost).
 * 3. Optionally augments with pgvector cosine similarity (`match_knowledge_chunks`) when embeddings exist.
 * 4. Returns only the top bounded chunks with explicit trust tier & source metadata.
 */
export async function retrieveRelevantKnowledge(
  params: RetrieveKnowledgeParams
): Promise<{
  sources: KnowledgeSourceRef[];
  formattedContext: string;
}> {
  const {
    supabase,
    organizationId,
    projectId,
    query,
    allowedStatuses = ['approved_fact', 'imported_source'],
    maxChunks = 5,
    enableVectorSearch = true,
  } = params;

  const queryKeywords = extractQueryKeywords(query);
  const candidateMap = new Map<string, KnowledgeSourceRef>();

  // Step 1: Metadata & keyword-filtered query on active knowledge chunks + items
  const { data: items } = await supabase
    .from('knowledge_items')
    .select('id, title, item_type, status, project_id, content_text')
    .eq('organization_id', organizationId)
    .in('status', allowedStatuses)
    .order('updated_at', { ascending: false })
    .limit(40);

  if (items && items.length > 0) {
    const scopedItems = items.filter(
      (item) => !projectId || !item.project_id || item.project_id === projectId
    );
    const itemIds = scopedItems.map((i) => i.id);
    const itemLookup = new Map(scopedItems.map((i) => [i.id, i]));

    if (itemIds.length > 0) {
      const { data: chunks } = await supabase
        .from('knowledge_chunks')
        .select('id, knowledge_item_id, content')
        .eq('organization_id', organizationId)
        .in('knowledge_item_id', itemIds)
        .limit(120);

      if (chunks && chunks.length > 0) {
        for (const chunk of chunks) {
          const parent = itemLookup.get(chunk.knowledge_item_id);
          if (!parent) continue;

          const score = scoreChunkKeywordRelevance({
            queryKeywords,
            title: parent.title,
            content: chunk.content,
            trustStatus: parent.status as KnowledgeTrustStatus,
          });

          if (score > 0) {
            candidateMap.set(chunk.id, {
              knowledge_item_id: parent.id,
              chunk_id: chunk.id,
              title: parent.title,
              item_type: parent.item_type as KnowledgeItemType,
              trust_status: parent.status as KnowledgeTrustStatus,
              snippet: chunk.content.slice(0, 750),
              score,
            });
          }
        }
      } else {
        // Fallback if item has content_text without chunks yet
        for (const item of scopedItems) {
          if (!item.content_text?.trim()) continue;
          const score = scoreChunkKeywordRelevance({
            queryKeywords,
            title: item.title,
            content: item.content_text,
            trustStatus: item.status as KnowledgeTrustStatus,
          });
          if (score > 0) {
            candidateMap.set(item.id, {
              knowledge_item_id: item.id,
              title: item.title,
              item_type: item.item_type as KnowledgeItemType,
              trust_status: item.status as KnowledgeTrustStatus,
              snippet: item.content_text.slice(0, 750),
              score,
            });
          }
        }
      }
    }
  }

  // Step 2: Augment with pgvector similarity search when configured and beneficial
  if (enableVectorSearch && query.trim().length >= 12 && items && items.length > 0) {
    const embedResult = await generateEmbeddingWithFallback(query).catch(() => null);
    if (embedResult) {
      const { data: vectorMatches } = await supabase.rpc('match_knowledge_chunks', {
        p_organization_id: organizationId,
        p_query_embedding: embedResult.embedding,
        p_project_id: projectId ?? null,
        p_match_count: maxChunks,
        p_similarity_threshold: 0.35,
      });

      if (Array.isArray(vectorMatches)) {
        for (const match of vectorMatches as Array<{
          chunk_id: string;
          knowledge_item_id: string;
          title: string;
          item_type: KnowledgeItemType;
          trust_status: KnowledgeTrustStatus;
          content: string;
          similarity: number;
        }>) {
          if (!allowedStatuses.includes(match.trust_status)) continue;
          const existing = candidateMap.get(match.chunk_id);
          const combinedScore = Number(
            ((existing?.score ?? 0) * 0.5 + match.similarity * 0.8).toFixed(4)
          );
          candidateMap.set(match.chunk_id, {
            knowledge_item_id: match.knowledge_item_id,
            chunk_id: match.chunk_id,
            title: match.title,
            item_type: match.item_type,
            trust_status: match.trust_status,
            snippet: match.content.slice(0, 750),
            score: combinedScore,
          });
        }
      }
    }
  }

  const ranked = Array.from(candidateMap.values())
    .sort((a, b) => (b.score ?? 0) - (a.score ?? 0))
    .slice(0, maxChunks);

  if (ranked.length === 0) {
    return {
      sources: [],
      formattedContext: 'No matching Company Brain documents or verified memory records found.',
    };
  }

  const formattedContext = ranked
    .map((src, idx) => {
      const trustTag =
        src.trust_status === 'approved_fact'
          ? 'VERIFIED COMPANY FACT'
          : src.trust_status === 'imported_source'
            ? 'IMPORTED SOURCE MATERIAL'
            : 'UNVERIFIED AI SUGGESTION';
      return `[Source ${idx + 1}: "${src.title}" | Type: ${src.item_type} | Trust: ${trustTag}]\n${src.snippet}`;
    })
    .join('\n\n');

  return {
    sources: ranked,
    formattedContext,
  };
}
