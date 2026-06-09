import { getBrightnessLabel } from '@ziweidoushu/core';
import type { ChartContext } from '../context/chart-context';
import type { Evidence, InterpretSection, SchoolId } from '../types';
import {
  buildStarProfileView,
  formatStarProfileForTooltip,
  getSynthesizedStarProfile,
  listSynthesizedStarNames,
} from './profile-loader';
import { isCatalogStar, sortCatalogStars, INTERPRETATION_STARS, type InterpretationStar } from './star-catalog';
import { formatSnippetCitation, loadBookSnippets, type BookSnippet } from './book-loader';
import { isCleanSnippet } from '../rag/snippet-filter';

const PREFERRED_BOOKS = [
  '紫微斗数 简体',
  '徐曾生紫微斗数命运分析(1)',
  '紫微斗数大全-令东来',
  '大德山人-紫微斗数精成（上下编） (1)',
  '紫微斗数光明',
];

export interface StarBookReading {
  star: string;
  snippetId: string;
  book: string;
  text: string;
  citation: string;
  palaceIndex?: number;
  palaceName?: string;
}

let starIndex: Map<string, BookSnippet[]> | null = null;

function bookScore(book: string): number {
  const idx = PREFERRED_BOOKS.indexOf(book);
  return idx >= 0 ? PREFERRED_BOOKS.length - idx : 0;
}

function getStarIndex(): Map<string, BookSnippet[]> {
  if (starIndex) return starIndex;
  const index = new Map<string, BookSnippet[]>();
  for (const snippet of loadBookSnippets()) {
    if (!isCleanSnippet(snippet) || snippet.category !== 'star') continue;
    if (!isCatalogStar(snippet.title)) continue;
    const list = index.get(snippet.title) ?? [];
    list.push(snippet);
    index.set(snippet.title, list);
  }
  for (const [star, list] of index) {
    list.sort((a, b) => a.id.localeCompare(b.id));
    index.set(star, list);
  }
  starIndex = index;
  return index;
}

export function resetStarBookIndex(): void {
  starIndex = null;
}

export function findStarPalaceIndex(ctx: ChartContext, star: string): number | undefined {
  for (let i = 0; i < 12; i++) {
    if (ctx.getStarNames(i).includes(star)) return i;
  }
  return undefined;
}

function scoreStarSnippet(
  snippet: BookSnippet,
  star: string,
  palaceIndex?: number,
  palaceName?: string
): number {
  let score = 0;
  if (snippet.title === star) score += 3;
  if (/性格|性情|星性|特质|代表/.test(snippet.text)) score += 4;
  if (/庙|旺|陷|落|得地|失陷|平/.test(snippet.text)) score += 2;
  if (palaceName && snippet.text.includes(palaceName.replace(/宫$/, ''))) score += 5;
  if (palaceIndex !== undefined) {
    const brightness = getBrightnessLabel(star, palaceIndex);
    if (brightness && snippet.text.includes(brightness)) score += 5;
  }
  // 书目仅作同分时的微弱 tie-break，避免整盘只出自一本书
  score += bookScore(snippet.book) * 0.1;
  return score;
}

/** 同盘内每本书最多引用次数，避免整段星情出自单一书目 */
const MAX_STAR_READINGS_PER_BOOK = 2;

function pickBestSnippet(
  ranked: Array<{ snippet: BookSnippet; score: number }>,
  bookUseCount?: Map<string, number>
): BookSnippet | null {
  if (!ranked.length) return null;
  const bestScore = ranked[0]!.score;

  const underCap = ranked.filter(
    (r) => (bookUseCount?.get(r.snippet.book) ?? 0) < MAX_STAR_READINGS_PER_BOOK
  );
  const pool = underCap.length ? underCap : ranked;

  const nearBest = pool.filter((r) => r.score >= bestScore - 3);
  const search = nearBest.length ? nearBest : pool;

  search.sort((a, b) => {
    const useA = bookUseCount?.get(a.snippet.book) ?? 0;
    const useB = bookUseCount?.get(b.snippet.book) ?? 0;
    if (useA !== useB) return useA - useB;
    if (b.score !== a.score) return b.score - a.score;
    return a.snippet.id.localeCompare(b.snippet.id);
  });

  return search[0]!.snippet;
}

/** 为单颗星确定性选取融汇星情（优先多书 profile，fallback 语料片段） */
export function pickStarReading(
  star: string,
  ctx: ChartContext,
  _school: SchoolId,
  bookUseCount?: Map<string, number>
): StarBookReading | null {
  if (!isCatalogStar(star)) return null;

  const palaceIndex = findStarPalaceIndex(ctx, star);
  const palace = palaceIndex !== undefined ? ctx.getPalace(palaceIndex) : undefined;
  const profileView = buildStarProfileView(star, palace?.name);

  if (profileView && profileView.bookCount > 0) {
    const formatted = formatStarProfileForTooltip(profileView);
    const book =
      profileView.palaceApplication?.book ??
      profileView.citations[0]?.book ??
      getSynthesizedStarProfile(star)?.sources[0]?.book ??
      '多书融汇';
    return {
      star,
      snippetId: `profile-${star}-${palace?.name ?? 'general'}`,
      book,
      text: formatted.text.replace(/\n/g, ' '),
      citation: `《${book}》等 ${profileView.bookCount} 书`,
      palaceIndex,
      palaceName: palace?.name,
    };
  }

  const candidates = getStarIndex().get(star);
  if (!candidates?.length) return null;

  const ranked = candidates
    .map((snippet) => ({
      snippet,
      score: scoreStarSnippet(snippet, star, palaceIndex, palace?.name),
    }))
    .sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      const useA = bookUseCount?.get(a.snippet.book) ?? 0;
      const useB = bookUseCount?.get(b.snippet.book) ?? 0;
      if (useA !== useB) return useA - useB;
      const bookTie = bookScore(b.snippet.book) - bookScore(a.snippet.book);
      if (bookTie !== 0) return bookTie;
      return a.snippet.id.localeCompare(b.snippet.id);
    });

  const best = pickBestSnippet(ranked, bookUseCount);
  if (!best) return null;

  return {
    star,
    snippetId: best.id,
    book: best.book,
    text: best.text,
    citation: formatSnippetCitation(best),
    palaceIndex,
    palaceName: palace?.name,
  };
}

/** 命盘出现的全部星曜（稳定排序） */
export function collectChartStars(ctx: ChartContext): string[] {
  const names = new Set<string>();
  for (let i = 0; i < 12; i++) {
    for (const star of ctx.getStarNames(i)) {
      if (isCatalogStar(star)) names.add(star);
    }
  }
  return sortCatalogStars(names);
}

export function starReadingToEvidence(reading: StarBookReading, school: SchoolId): Evidence {
  return {
    ruleId: `star-book-${reading.snippetId}`,
    school,
    palaceIndex: reading.palaceIndex,
    stars: [reading.star],
    source: reading.book,
    snippetId: reading.snippetId,
    book: reading.book,
  };
}

export function formatStarReadingBullet(reading: StarBookReading): string {
  const where = reading.palaceName ? `（${reading.palaceName}）` : '';
  const excerpt = reading.text.replace(/\s+/g, ' ').slice(0, 140);
  const tail = reading.text.length > 140 ? '…' : '';
  return `${reading.star}${where}：${excerpt}${tail} — ${reading.citation}`;
}

export function buildStarSentimentSection(
  ctx: ChartContext,
  school: SchoolId,
  stars?: string[]
): InterpretSection {
  const targetStars = stars ?? collectChartStars(ctx);
  const bookUseCount = new Map<string, number>();
  const readings: StarBookReading[] = [];
  for (const star of targetStars) {
    const reading = pickStarReading(star, ctx, school, bookUseCount);
    if (reading) {
      readings.push(reading);
      bookUseCount.set(reading.book, (bookUseCount.get(reading.book) ?? 0) + 1);
    }
  }

  return {
    title: '星情（典籍）',
    bullets: readings.length
      ? readings.map(formatStarReadingBullet)
      : ['命盘星曜暂无匹配的典籍星情摘录。'],
    evidence: readings.map((r) => starReadingToEvidence(r, school)),
  };
}

export function buildPalaceStarSentimentSection(
  ctx: ChartContext,
  palaceIndex: number,
  school: SchoolId
): InterpretSection {
  const stars = sortCatalogStars(ctx.getStarNames(palaceIndex));
  return buildStarSentimentSection(ctx, school, stars);
}

/** 语料库中已收录星情的星曜列表 */
export function listStarsWithBookCorpus(): InterpretationStar[] {
  const fromProfiles = listSynthesizedStarNames();
  if (fromProfiles.length >= INTERPRETATION_STARS.length) return fromProfiles;
  return sortCatalogStars(getStarIndex().keys());
}
