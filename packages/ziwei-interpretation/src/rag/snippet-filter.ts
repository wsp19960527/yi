import type { BookSnippet } from '../knowledge/book-loader';

/** 格局 title 噪声模式（R3 验收） */
export const PATTERN_NOISE_TITLE_RE =
  /部落格|此种格|自立格|上班格|求财格|生意格|生意技术格|先天格|差四格/;

const MIN_TEXT_LENGTH = 12;
const MAX_TEXT_LENGTH = 220;

export function isCleanSnippetText(text: string): boolean {
  if (text.includes('<') || text.includes('http')) return false;
  if (text.length < MIN_TEXT_LENGTH || text.length > MAX_TEXT_LENGTH) return false;
  if (/部落格|百度|www\.|img_in|word-wrap|style=/.test(text)) return false;
  return true;
}

export function isCleanSnippet(snippet: Pick<BookSnippet, 'text' | 'title' | 'category'>): boolean {
  if (!isCleanSnippetText(snippet.text)) return false;
  if (snippet.category === 'pattern' && PATTERN_NOISE_TITLE_RE.test(snippet.title)) {
    return false;
  }
  return true;
}

export function countPatternNoiseInCorpus(
  snippets: Array<Pick<BookSnippet, 'title' | 'category'>>
): number {
  return snippets.filter(
    (s) => s.category === 'pattern' && PATTERN_NOISE_TITLE_RE.test(s.title)
  ).length;
}
