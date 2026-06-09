import type { BookSnippet } from '../knowledge/book-loader';
import { isCleanSnippet } from './snippet-filter';
import { tokenizeForRag } from './tokenizer';
import type { RagChunk } from './types';

export { isCleanSnippet, isCleanSnippetText, countPatternNoiseInCorpus } from './snippet-filter';

export function snippetToChunk(snippet: BookSnippet): RagChunk | null {
  if (!isCleanSnippet(snippet)) return null;
  const text = snippet.text.replace(/\s+/g, ' ').trim();
  const tokens = tokenizeForRag(`${snippet.title} ${text}`, snippet.keywords);
  if (tokens.length === 0) return null;
  return {
    id: snippet.id,
    book: snippet.book,
    category: snippet.category,
    title: snippet.title,
    text,
    keywords: snippet.keywords,
    tokens,
  };
}

export function buildChunksFromSnippets(snippets: BookSnippet[]): RagChunk[] {
  return snippets.map(snippetToChunk).filter((c): c is RagChunk => c !== null);
}
