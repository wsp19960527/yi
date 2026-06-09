import { describe, it, expect } from 'vitest';
import { computeChart, resolveBirthDate } from '@ziweidoushu/core';
import { createChartContext } from '../context/chart-context';
import { buildRagQuery } from '../rag/context-builder';

describe('buildRagQuery（R5）', () => {
  it('吴佩孚：含五行局、命宫地支、武曲天府', () => {
    const date = resolveBirthDate({ calendar: 'lunar', year: 1874, month: 3, day: 7, hour: 8 });
    const chart = computeChart({ date, gender: '男' });
    const ctx = createChartContext(chart);
    const query = buildRagQuery(ctx, {});

    expect(query.text).toContain('水二局');
    expect(query.text).toContain('子');
    expect(query.terms.some((t) => t === '武曲' || t === '天府')).toBe(true);
  });

  it('杀破狼命例：query 含贪狼与格局名', () => {
    const date = resolveBirthDate({ calendar: 'lunar', year: 1964, month: 2, day: 18, hour: 2 });
    const chart = computeChart({ date, gender: '女' });
    const ctx = createChartContext(chart);
    const query = buildRagQuery(ctx, { patternNames: ['杀破狼'] });

    expect(query.text).toContain('杀破狼');
    expect(query.terms.some((t) => t === '贪狼')).toBe(true);
  });

  it('career 主题：query 含事业相关词', () => {
    const chart = computeChart({ date: new Date('1995-06-24T02:00:00'), gender: '男' });
    const ctx = createChartContext(chart);
    const query = buildRagQuery(ctx, { topic: 'career' });

    expect(query.text).toMatch(/事业|官禄/);
    expect(query.topic).toBe('career');
  });
});
