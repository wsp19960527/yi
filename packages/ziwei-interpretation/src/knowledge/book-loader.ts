import bookSourcesData from './generated/book-sources.json';
import snippetsData from './generated/snippets.json';
import casesData from './generated/cases-candidates.json';
import type { ChartContext } from '../context/chart-context';
import type { InterpretSection, SchoolId } from '../types';
import { retrieveBookContext } from '../rag/retrieve';
import { isCleanSnippet } from '../rag/snippet-filter';

export interface BookSource {
  file: string;
  title: string;
  snippetCount: number;
  caseCount: number;
}

export interface BookSnippet {
  id: string;
  book: string;
  category: 'pattern' | 'star' | 'palace' | 'topic' | 'rule';
  title: string;
  text: string;
  keywords: string[];
}

export interface BookCaseCandidate {
  id: string;
  book: string;
  title: string;
  birthText: string;
  gender?: '男' | '女';
  fiveElements?: string;
  solarDate?: string;
  lunarDate?: string;
  narrative: string;
  keywords: string[];
  patternMentions: string[];
}

/** 典籍解读优先使用的书目（噪声较少） */
const PREFERRED_BOOKS = [
  '紫微斗数 简体',
  '徐曾生紫微斗数命运分析(1)',
  '紫微斗数大全-令东来',
  '大德山人-紫微斗数精成（上下编） (1)',
  '紫微斗数光明',
];

const bookSources = bookSourcesData as BookSource[];
const snippets = snippetsData as BookSnippet[];
const caseCandidates = casesData as BookCaseCandidate[];

export function loadBookSources(): BookSource[] {
  return bookSources;
}

export function loadBookSnippets(): BookSnippet[] {
  return snippets;
}

export function loadBookCaseCandidates(): BookCaseCandidate[] {
  return caseCandidates;
}

function bookScore(book: string): number {
  const idx = PREFERRED_BOOKS.indexOf(book);
  return idx >= 0 ? PREFERRED_BOOKS.length - idx : 0;
}

function rankSnippets(list: BookSnippet[]): BookSnippet[] {
  return [...list].sort((a, b) => {
    const byBook = bookScore(b.book) - bookScore(a.book);
    if (byBook !== 0) return byBook;
    return a.id.localeCompare(b.id);
  });
}

export function findSnippetsByKeyword(keyword: string, limit = 5): BookSnippet[] {
  const hits = snippets.filter(
    (s) =>
      isCleanSnippet(s) &&
      (s.keywords.some((k) => k.includes(keyword) || keyword.includes(k)) ||
        s.text.includes(keyword) ||
        s.title.includes(keyword))
  );
  return rankSnippets(hits).slice(0, limit);
}

export function findSnippetsForStars(stars: string[], limit = 3): BookSnippet[] {
  if (!stars.length) return [];
  const hits = snippets.filter(
    (s) => isCleanSnippet(s) && stars.some((star) => s.text.includes(star) || s.keywords.includes(star))
  );
  return rankSnippets(hits).slice(0, limit);
}

export function findSnippetsForPattern(patternName: string, limit = 2): BookSnippet[] {
  const key = patternName.replace(/格$/, '');
  return findSnippetsByKeyword(key, limit).filter(
    (s) => s.category === 'pattern' || s.text.includes(patternName) || s.text.includes(key)
  );
}

export function findSnippetsForPalace(palaceName: string, limit = 2): BookSnippet[] {
  const hits = snippets.filter(
    (s) =>
      isCleanSnippet(s) &&
      s.category === 'palace' &&
      (s.title.includes(palaceName) || s.text.includes(palaceName))
  );
  return rankSnippets(hits).slice(0, limit);
}

export function formatSnippetCitation(snippet: BookSnippet): string {
  const excerpt = snippet.text.replace(/\s+/g, ' ').slice(0, 80);
  return `《${snippet.book}》：${excerpt}${snippet.text.length > 80 ? '…' : ''}`;
}

/** 根据命盘上下文选取典籍片段（RAG 唯一入口，R6） */
export function pickBookReferences(ctx: ChartContext, patternNames: string[] = [], limit = 2): BookSnippet[] {
  return retrieveBookContext(ctx, { patternNames, limit }).map((h) => ({
    id: h.chunkId,
    book: h.book,
    category: h.category,
    title: h.title,
    text: h.text,
    keywords: [],
  }));
}

export function buildBookReferenceBullets(ctx: ChartContext, patternNames: string[] = []): string[] {
  return pickBookReferences(ctx, patternNames).map(formatSnippetCitation);
}

export function buildBookReferenceSection(
  ctx: ChartContext,
  school: SchoolId,
  patternNames: string[] = [],
  limit = 2
): InterpretSection {
  const refs = pickBookReferences(ctx, patternNames, limit);
  return {
    title: '典籍参考',
    bullets: refs.map(formatSnippetCitation),
    evidence: refs.map((snippet, i) => ({
      ruleId: `book-ref-${snippet.id}`,
      school,
      palaceIndex: ctx.soulIndex,
      source: snippet.book,
      snippetId: snippet.id,
      book: snippet.book,
    })),
  };
}
