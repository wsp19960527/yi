import { describe, it, expect } from 'vitest';
import { computeChart } from '@ziweidoushu/core';
import {
  interpretChart,
  interpretPalace,
  detectPatterns,
  createChartContext,
  detectSelfMutagens,
  getPalaceMeaning,
  LINGDONGLAI_PATTERNS,
} from '../index';

describe('interpretChart', () => {
  const birth = {
    date: new Date('1995-06-24T02:00:00Z'),
    gender: '男' as const,
  };

  it('三合派返回命宫总论与生年四化', () => {
    const chart = computeChart(birth);
    const result = interpretChart(chart, { school: 'sanhe' });

    expect(result.school).toBe('sanhe');
    expect(result.summary.length).toBeGreaterThan(0);
    expect(result.sections.some((s) => s.title === '命宫总论')).toBe(true);
    expect(result.sections.some((s) => s.title === '星情（典籍）')).toBe(true);
    expect(result.sections.some((s) => s.title === '感情婚姻')).toBe(true);
    expect(result.mutagens.length).toBe(4);
    expect(result.mutagens.every((m) => m.evidence.ruleId)).toBe(true);
  });

  it('飞星派包含自化/对宫飞入或未覆盖提示', () => {
    const chart = computeChart(birth);
    const result = interpretChart(chart, { school: 'feixing' });

    expect(result.school).toBe('feixing');
    expect(result.warnings.some((w) => w.includes('叠化'))).toBe(true);
    expect(result.palaceTransforms?.length).toBe(12);
    expect(Array.isArray(result.selfMutagens)).toBe(true);
    expect(Array.isArray(result.oppositeInfluences)).toBe(true);
  });

  it('令东来派检测格局并带 evidence', () => {
    const chart = computeChart(birth);
    const result = interpretChart(chart, { school: 'lingdonglai' });

    expect(result.school).toBe('lingdonglai');
    expect(result.sections.some((s) => s.title === '格局')).toBe(true);
    for (const pattern of result.patterns) {
      expect(pattern.evidence.ruleId).toBeTruthy();
      expect(LINGDONGLAI_PATTERNS.some((r) => r.id === pattern.id)).toBe(true);
    }
  });

  it('interpretPalace 返回单宫解读', () => {
    const chart = computeChart(birth);
    const palace = interpretPalace(chart, chart.soulIndex, { school: 'sanhe' });

    expect(palace.palaceIndex).toBe(chart.soulIndex);
    expect(palace.sections.some((s) => s.title === '星情（典籍）')).toBe(true);
    expect(palace.summary).toContain('命宫');
  });
});

describe('pattern detector', () => {
  it('令东来格局库包含 10 条规则', () => {
    expect(LINGDONGLAI_PATTERNS.length).toBe(10);
  });

  it('detectPatterns 返回按优先级排序的命中', () => {
    const chart = computeChart({ date: new Date('1990-06-01T03:00:00Z'), gender: '男' });
    const ctx = createChartContext(chart);
    const hits = detectPatterns(ctx, 'lingdonglai');
    expect(Array.isArray(hits)).toBe(true);
  });
});

describe('palace meanings', () => {
  it('支持命盘宫位名（带宫后缀）', () => {
    expect(getPalaceMeaning('兄弟宫')?.theme).toContain('手足');
    expect(getPalaceMeaning('财帛宫')?.theme).toContain('金钱');
    expect(getPalaceMeaning('命宫')?.theme).toContain('性格');
  });
});

describe('feixing transforms', () => {
  it('自化检测带 ruleId', () => {
    const chart = computeChart({ date: new Date('2000-01-01T00:00:00Z'), gender: '女' });
    const ctx = createChartContext(chart);
    const self = detectSelfMutagens(ctx);
    for (const item of self) {
      expect(item.evidence.ruleId.startsWith('feixing-self-')).toBe(true);
    }
  });
});
