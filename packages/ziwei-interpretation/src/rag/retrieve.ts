import snippetsData from '../knowledge/generated/snippets.json';
import type { BookSnippet } from '../knowledge/book-loader';
import type { ChartContext } from '../context/chart-context';
import { buildChunksFromSnippets } from './chunker';
import { searchBm25, initBm25Index } from './bm25-retriever';
import { buildRagQuery } from './context-builder';
import type { RagChunk, RagHit, RagRetrieveOptions } from './types';

let cachedChunks: RagChunk[] | null = null;

export function getRagCorpus(): RagChunk[] {
  if (!cachedChunks) {
    cachedChunks = buildChunksFromSnippets(snippetsData as BookSnippet[]);
    initBm25Index(cachedChunks);
  }
  return cachedChunks;
}

/** RAG 检索：基于 BM25 的典籍语义召回 */
export function retrieveBookContext(
  ctx: ChartContext,
  options: RagRetrieveOptions = {}
): RagHit[] {
  const chunks = getRagCorpus();
  const query = buildRagQuery(ctx, options);
  return searchBm25(query, chunks, options.limit ?? 5, options.minScore ?? 0.01);
}

export function formatRagCitation(hit: RagHit): string {
  return hit.citation;
}

export function resetRagCache(): void {
  cachedChunks = null;
}
