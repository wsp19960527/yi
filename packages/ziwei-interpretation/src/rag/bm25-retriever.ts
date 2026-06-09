import type { RagChunk, RagHit, RagRetrievalQuery } from './types';

const K1 = 1.2;
const B = 0.75;

interface Bm25Index {
  chunks: RagChunk[];
  avgDocLength: number;
  idf: Map<string, number>;
}

let cachedIndex: Bm25Index | null = null;

function buildIndex(chunks: RagChunk[]): Bm25Index {
  const docFreq = new Map<string, number>();
  let totalLen = 0;

  for (const chunk of chunks) {
    totalLen += chunk.tokens.length;
    const seen = new Set(chunk.tokens);
    for (const token of seen) {
      docFreq.set(token, (docFreq.get(token) ?? 0) + 1);
    }
  }

  const avgDocLength = chunks.length ? totalLen / chunks.length : 0;
  const idf = new Map<string, number>();
  const n = chunks.length;

  for (const [token, df] of docFreq) {
    idf.set(token, Math.log(1 + (n - df + 0.5) / (df + 0.5)));
  }

  return { chunks, avgDocLength, idf };
}

function termFrequency(tokens: string[], term: string): number {
  return tokens.filter((t) => t === term).length;
}

function scoreDocument(
  queryTerms: string[],
  chunk: RagChunk,
  index: Bm25Index
): number {
  let score = 0;
  const docLen = chunk.tokens.length || 1;

  for (const term of queryTerms) {
    const idf = index.idf.get(term);
    if (!idf) continue;
    const tf = termFrequency(chunk.tokens, term);
    const numerator = tf * (K1 + 1);
    const denominator = tf + K1 * (1 - B + (B * docLen) / (index.avgDocLength || 1));
    score += idf * (numerator / denominator);
  }

  return score;
}

const PREFERRED_BOOKS = [
  '紫微斗数 简体',
  '徐曾生紫微斗数命运分析(1)',
  '紫微斗数大全-令东来',
  '大德山人-紫微斗数精成（上下编） (1)',
  '紫微斗数光明',
];

const MAJOR_STAR_TERMS = new Set([
  '紫微', '天机', '太阳', '武曲', '天同', '廉贞', '天府', '太阴', '贪狼', '巨门',
  '天相', '天梁', '七杀', '破军',
]);

function bookBoost(book: string): number {
  const idx = PREFERRED_BOOKS.indexOf(book);
  return idx >= 0 ? (PREFERRED_BOOKS.length - idx) * 0.05 : 0;
}

function relevanceBoost(query: RagRetrievalQuery, queryTerms: string[], chunk: RagChunk): number {
  let boost = bookBoost(chunk.book);

  for (const term of queryTerms) {
    if (MAJOR_STAR_TERMS.has(term) && (chunk.text.includes(term) || chunk.title.includes(term))) {
      boost += 0.12;
    }
    if ((term.includes('朝垣') || term.includes('杀破狼') || term.includes('同宫')) &&
      (chunk.text.includes(term) || chunk.title.includes(term))) {
      boost += 0.1;
    }
  }

  for (const pattern of query.patternNames ?? []) {
    const key = pattern.replace(/格$/, '');
    if (chunk.category === 'pattern' &&
      (chunk.title.includes(key) || chunk.text.includes(key) || chunk.text.includes(pattern))) {
      boost += 0.2;
    }
  }

  if (query.topic === 'marriage' && /夫妻|感情|婚姻|桃花/.test(chunk.text)) boost += 0.08;
  if (query.topic === 'career' && /事业|官禄|财帛|工作/.test(chunk.text)) boost += 0.08;
  if (query.topic === 'health' && /疾厄|健康|病|寿/.test(chunk.text)) boost += 0.08;

  return boost;
}

export function initBm25Index(chunks: RagChunk[]): void {
  cachedIndex = buildIndex(chunks);
}

export function getBm25Index(): Bm25Index | null {
  return cachedIndex;
}

export function searchBm25(
  query: RagRetrievalQuery,
  chunks: RagChunk[],
  limit = 5,
  minScore = 0.01
): RagHit[] {
  if (!cachedIndex || cachedIndex.chunks.length !== chunks.length) {
    initBm25Index(chunks);
  }
  const index = cachedIndex!;

  const queryTerms = [...new Set([...query.terms, ...tokenizeQueryText(query.text)])];
  if (queryTerms.length === 0) return [];

  const hits: RagHit[] = [];

  for (const chunk of index.chunks) {
    let score = scoreDocument(queryTerms, chunk, index);
    score += relevanceBoost(query, queryTerms, chunk);

    if (score < minScore) continue;

    hits.push({
      chunkId: chunk.id,
      book: chunk.book,
      category: chunk.category,
      title: chunk.title,
      text: chunk.text,
      score,
      citation: formatCitation(chunk),
    });
  }

  return hits.sort((a, b) => b.score - a.score).slice(0, limit);
}

function tokenizeQueryText(text: string): string[] {
  const terms: string[] = [];
  for (const part of text.split(/[\s，。；：、]+/)) {
    if (part.length >= 2) terms.push(part);
  }
  return terms;
}

function formatCitation(chunk: RagChunk): string {
  const excerpt = chunk.text.slice(0, 80);
  return `《${chunk.book}》：${excerpt}${chunk.text.length > 80 ? '…' : ''}`;
}

export function resetBm25Index(): void {
  cachedIndex = null;
}
