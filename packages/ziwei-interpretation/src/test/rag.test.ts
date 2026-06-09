import { describe, it, expect } from 'vitest';
import { computeChart } from '@ziweidoushu/core';
import { createChartContext } from '../context/chart-context';
import { retrieveBookContext, getRagCorpus } from '../rag/retrieve';
import { buildRagQuery } from '../rag/context-builder';

describe('RAG 知识库', () => {
  it('语料库可从 snippets 构建', () => {
    const corpus = getRagCorpus();
    expect(corpus.length).toBeGreaterThan(400);
    expect(corpus.every((c) => c.tokens.length > 0)).toBe(true);
  });

  it('吴佩孚命盘可召回武曲/天府相关片段', () => {
    const chart = computeChart({
      date: new Date('1874-04-22T08:00:00'),
      gender: '男',
    });
    const ctx = createChartContext(chart);
    const hits = retrieveBookContext(ctx, { patternNames: [], limit: 5 });
    expect(hits.length).toBeGreaterThan(0);
    const blob = hits.map((h) => h.text).join(' ');
    expect(blob.includes('武曲') || blob.includes('天府')).toBe(true);
  });

  it('buildRagQuery 含命宫主星与五行', () => {
    const chart = computeChart({
      date: new Date('1964-03-31T02:00:00'),
      gender: '女',
    });
    const ctx = createChartContext(chart);
    const query = buildRagQuery(ctx, { patternNames: ['杀破狼'], topic: 'marriage' });
    expect(query.text).toContain('火六局');
    expect(query.terms.some((t) => t.includes('贪') || t === '贪狼')).toBe(true);
  });

  it('主题检索偏向对应宫位语汇', () => {
    const chart = computeChart({
      date: new Date('1995-06-24T02:00:00'),
      gender: '男',
    });
    const ctx = createChartContext(chart);
    const careerHits = retrieveBookContext(ctx, { topic: 'career', limit: 3 });
    expect(careerHits.length).toBeGreaterThan(0);
  });
});
