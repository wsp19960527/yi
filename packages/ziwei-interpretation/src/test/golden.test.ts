import { describe, it, expect } from 'vitest';
import { computeChart } from '@ziweidoushu/core';
import {
  interpretChart,
  interpretTopic,
  detectPatterns,
  createChartContext,
} from '../index';

/** 标准盘样本：用于 golden 断言 */
const GOLDEN_CHARTS = {
  /** 1995-06-24 男 — 用于基础解读与主题 */
  baseline: {
    birth: { date: new Date('1995-06-24T02:00:00Z'), gender: '男' as const },
    expect: {
      mutagenCount: 4,
      hasSoulSection: true,
      topicTitles: ['感情婚姻', '事业', '健康'],
    },
  },
  /** 1990-06-01 男 — 常用于测试 */
  male1990: {
    birth: { date: new Date('1990-06-01T03:00:00Z'), gender: '男' as const },
    expect: { minPatterns: 0 },
  },
  /** 1990-01-01 女 */
  female1990: {
    birth: { date: new Date('1990-01-01T12:00:00Z'), gender: '女' as const },
    expect: { mutagenCount: 4 },
  },
  /** 2000-01-01 男 — 飞星自化 */
  feixing2000: {
    birth: { date: new Date('2000-01-01T00:00:00Z'), gender: '女' as const },
    expect: { mutagenCount: 4 },
  },
  /** 1988-04-15 男 — 龙年 */
  dragon1988: {
    birth: { date: new Date('1988-04-15T14:00:00Z'), gender: '男' as const },
    expect: { zodiac: '龙' },
  },
} as const;

describe('golden charts', () => {
  it('baseline: 三合派含命宫总论、四化、三主题', () => {
    const chart = computeChart(GOLDEN_CHARTS.baseline.birth);
    const result = interpretChart(chart, { school: 'sanhe' });

    expect(result.mutagens).toHaveLength(GOLDEN_CHARTS.baseline.expect.mutagenCount);
    expect(result.sections.some((s) => s.title === '命宫总论')).toBe(true);
    for (const title of GOLDEN_CHARTS.baseline.expect.topicTitles) {
      const section = result.sections.find((s) => s.title === title);
      expect(section).toBeTruthy();
      expect(section!.bullets.length).toBeGreaterThan(0);
      expect(section!.evidence.every((e) => e.ruleId)).toBe(true);
    }
  });

  it('baseline: 令东来格局命中带 ruleId', () => {
    const chart = computeChart(GOLDEN_CHARTS.baseline.birth);
    const ctx = createChartContext(chart);
    const hits = detectPatterns(ctx, 'lingdonglai');
    for (const hit of hits) {
      expect(hit.evidence.ruleId).toBe(hit.id);
      expect(hit.name.length).toBeGreaterThan(0);
    }
  });

  it('5 张标准盘均可生成解读且 summary 非空', () => {
    for (const [, sample] of Object.entries(GOLDEN_CHARTS)) {
      const chart = computeChart(sample.birth);
      const result = interpretChart(chart, { school: 'sanhe' });
      expect(result.summary.length).toBeGreaterThan(0);
      expect(result.mutagens).toHaveLength(4);
    }
  });

  it('interpretTopic 感情/事业/健康均有输出', () => {
    const chart = computeChart(GOLDEN_CHARTS.baseline.birth);
    for (const topic of ['marriage', 'career', 'health'] as const) {
      const section = interpretTopic(chart, topic, { school: 'sanhe' });
      expect(section.bullets.length).toBeGreaterThan(0);
      expect(section.evidence.length).toBeGreaterThan(0);
    }
  });

  it('dragon1988 生肖与解读一致', () => {
    const chart = computeChart(GOLDEN_CHARTS.dragon1988.birth);
    expect(chart.zodiac).toBe(GOLDEN_CHARTS.dragon1988.expect.zodiac);
    const result = interpretChart(chart, { school: 'lingdonglai' });
    expect(result.school).toBe('lingdonglai');
  });
});
