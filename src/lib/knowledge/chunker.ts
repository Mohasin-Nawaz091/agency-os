import { createHash } from 'crypto';

export function computeContentHash(content: string): string {
  const normalized = content.replace(/\r\n/g, '\n').trim();
  return createHash('sha256').update(normalized, 'utf8').digest('hex');
}

export interface TextChunk {
  index: number;
  content: string;
  contentHash: string;
}

/**
 * Splits extracted document or note text into bounded, coherent chunks (~900 chars)
 * aligned on paragraph or sentence boundaries for token-efficient retrieval.
 */
export function splitIntoChunks(
  rawText: string,
  maxChunkChars = 900,
  overlapChars = 120
): TextChunk[] {
  const cleaned = rawText.replace(/\r\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim();
  if (!cleaned) return [];

  if (cleaned.length <= maxChunkChars) {
    return [
      {
        index: 0,
        content: cleaned,
        contentHash: computeContentHash(cleaned),
      },
    ];
  }

  const paragraphs = cleaned.split(/\n\n+/);
  const chunks: string[] = [];
  let current = '';

  for (const para of paragraphs) {
    if ((current ? `${current}\n\n${para}` : para).length <= maxChunkChars) {
      current = current ? `${current}\n\n${para}` : para;
      continue;
    }

    if (current) {
      chunks.push(current);
      const tail = current.slice(-overlapChars);
      current = tail ? `${tail}\n\n${para}` : para;
    } else {
      current = para;
    }

    while (current.length > maxChunkChars) {
      let splitAt = current.lastIndexOf('. ', maxChunkChars);
      if (splitAt < maxChunkChars * 0.5) {
        splitAt = current.lastIndexOf(' ', maxChunkChars);
      }
      if (splitAt <= 0) {
        splitAt = maxChunkChars;
      } else {
        splitAt += 1;
      }

      const slice = current.slice(0, splitAt).trim();
      if (slice) chunks.push(slice);
      const overlap = slice.slice(-overlapChars);
      current = `${overlap} ${current.slice(splitAt).trim()}`.trim();
    }
  }

  if (current.trim()) {
    chunks.push(current.trim());
  }

  return chunks.map((content, index) => ({
    index,
    content,
    contentHash: computeContentHash(content),
  }));
}
