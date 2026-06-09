import { describe, it, expect } from 'vitest';
import { computeChart } from '@ziweidoushu/core';
import {
  interpretChart,
  createChartContext,
  collectChartStars,
  pickStarReading,
  buildStarSentimentSection,
  INTERPRETATION_STARS,
  listStarsWithBookCorpus,
} from '../index';

describe('典籍星情', () => {
  const birth = {
    date: new Date('1995-06-24T02:00:00'),
    gender: '男' as const,
  };

  it('语料库覆盖全部星表星曜', () => {
    const covered = new Set(listStarsWithBookCorpus());
    const missing = INTERPRETATION_STARS.filter((s) => !covered.has(s));
    expect(missing, `缺星情语料: ${missing.join('、')}`).toEqual([]);
  });

  it('pickStarReading 返回书名与 snippetId', () => {
    const chart = computeChart(birth);
    const ctx = createChartContext(chart);
    const stars = collectChartStars(ctx);
    expect(stars.length).toBeGreaterThan(0);

    const reading = pickStarReading(stars[0], ctx, 'sanhe');
    expect(reading).not.toBeNull();
    expect(reading!.book.length).toBeGreaterThan(0);
    expect(reading!.snippetId.startsWith('profile-')).toBe(true);
    expect(reading!.citation).toMatch(/《.+》/);
  });

  it('同盘同流派两次解读星情段落完全一致', () => {
    const chart = computeChart(birth);
    const a = interpretChart(chart, { school: 'sanhe' });
    const b = interpretChart(chart, { school: 'sanhe' });

    const starA = a.sections.find((s) => s.title === '星情（典籍）');
    const starB = b.sections.find((s) => s.title === '星情（典籍）');
    expect(starA).toBeDefined();
    expect(starB).toEqual(starA);
  });

  it('星情 evidence 含书名', () => {
    const chart = computeChart(birth);
    const ctx = createChartContext(chart);
    const section = buildStarSentimentSection(ctx, 'lingdonglai');
    for (const ev of section.evidence) {
      expect(ev.book).toBeTruthy();
      expect(ev.source).toBe(ev.book);
      expect(ev.snippetId).toBeTruthy();
    }
  });

  it('同盘星情引用融汇 profile（多书来源）', () => {
    const chart = computeChart(birth);
    const ctx = createChartContext(chart);
    const section = buildStarSentimentSection(ctx, 'sanhe');
    const texts = section.bullets.join(' ');
    expect(texts).toMatch(/书/);
    expect(section.evidence.length).toBeGreaterThan(10);
  });

  it('interpretChart 含星情（典籍）段落', () => {
    const chart = computeChart(birth);
    const result = interpretChart(chart, { school: 'sanhe' });
    expect(result.sections.some((s) => s.title === '星情（典籍）')).toBe(true);
  });
});
