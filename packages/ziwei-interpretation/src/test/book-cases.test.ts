import { describe, it, expect } from 'vitest';
import { computeChart, resolveBirthDate } from '@ziweidoushu/core';
import {
  interpretChart,
  interpretTopic,
  detectPatterns,
  createChartContext,
} from '../index';
import {
  loadBookSources,
  loadBookSnippets,
  findSnippetsForStars,
  pickBookReferences,
} from '../knowledge/book-loader';
import { retrieveBookContext } from '../rag/retrieve';
import { countPatternNoiseInCorpus } from '../rag/snippet-filter';
import bookCases from './fixtures/book-cases.json';

type BookCase = (typeof bookCases)[number];

function resolveBirth(caseDef: BookCase['birth']) {
  if (caseDef.calendar === 'solar') {
    const minute = 'minute' in caseDef ? caseDef.minute ?? 0 : 0;
    return new Date(caseDef.year, caseDef.month - 1, caseDef.day, caseDef.hour, minute, 0);
  }
  return resolveBirthDate({
    calendar: 'lunar',
    year: caseDef.year,
    month: caseDef.month,
    day: caseDef.day,
    hour: caseDef.hour,
  });
}

function palaceStars(chart: ReturnType<typeof computeChart>, name: string): string[] {
  const palace = chart.palaces.find((p) => p.name === name);
  if (!palace) return [];
  return [
    ...palace.majorStars.map((s) => s.name),
    ...palace.minorStars.map((s) => s.name),
  ];
}

function assertRagRecall(
  ctx: ReturnType<typeof createChartContext>,
  ragExpect: NonNullable<BookCase['expect']['ragExpect']>,
  patternNames: string[]
) {
  const limit = ragExpect.limit ?? 5;
  const hits = retrieveBookContext(ctx, { patternNames, limit });
  expect(hits.length).toBeGreaterThan(0);

  const blob = hits.map((h) => h.text).join(' ');
  const matched = ragExpect.keywords.filter((kw) => blob.includes(kw)).length;
  const minHits = ragExpect.minKeywordHits ?? 1;
  expect(matched).toBeGreaterThanOrEqual(minHits);
}

describe('典籍知识库', () => {
  it('已从 紫薇-md 生成书目与片段', () => {
    const sources = loadBookSources();
    const snippets = loadBookSnippets();
    expect(sources.length).toBeGreaterThanOrEqual(10);
    expect(snippets.length).toBeGreaterThan(500);
  });

  it('格局片段不含常见噪声词（R3）', () => {
    expect(countPatternNoiseInCorpus(loadBookSnippets())).toBe(0);
    const patterns = loadBookSnippets().filter((s) => s.category === 'pattern');
    expect(patterns.some((s) => s.title.includes('紫府朝垣'))).toBe(true);
  });

  it('可按主星检索典籍片段', () => {
    const hits = findSnippetsForStars(['武曲', '天府'], 5);
    expect(hits.length).toBeGreaterThan(0);
    expect(hits.some((h) => h.text.includes('武曲') || h.text.includes('天府'))).toBe(true);
  });
});

describe('书籍命例 — 解盘引擎', () => {
  for (const caseDef of bookCases) {
    describe(caseDef.id, () => {
      const birth = { date: resolveBirth(caseDef.birth), gender: caseDef.birth.gender };
      const chart = computeChart(birth);
      const ctx = createChartContext(chart);
      const expectDef = caseDef.expect;
      const patternNames = [
        ...(expectDef.patterns?.lingdonglai ?? []),
        ...(expectDef.patterns?.sanhe ?? []),
      ];

      it('排盘结构与书中描述一致', () => {
        expect(`${chart.yearStemBranch.stem}${chart.yearStemBranch.branch}`).toBe(
          expectDef.yearStemBranch
        );
        expect(chart.fiveElementsName).toBe(expectDef.fiveElementsName);

        const soul = chart.palaces.find((p) => p.name === '命宫');
        expect(soul?.branch).toBe(expectDef.soulBranch);
        expect(soul?.majorStars.map((s) => s.name)).toEqual(expectDef.soulMajorStars);

        if ('soulMaster' in expectDef && expectDef.soulMaster) {
          expect(chart.soul).toBe(expectDef.soulMaster);
        }
      });

      if (expectDef.palaceChecks) {
        it('关键宫位布局与命盘表一致', () => {
          for (const check of expectDef.palaceChecks) {
            const stars = palaceStars(chart, check.name);
            expect(chart.palaces.find((p) => p.name === check.name)?.branch).toBe(check.branch);
            for (const star of check.containsStars) {
              expect(stars.some((s) => s.includes(star))).toBe(true);
            }
          }
        });
      }

      it('格局检测与书中论断相符', () => {
        for (const [school, names] of Object.entries(expectDef.patterns)) {
          const hits = detectPatterns(ctx, school as 'sanhe' | 'lingdonglai').map((p) => p.name);
          for (const name of names) {
            expect(hits).toContain(name);
          }
        }
      });

      if (expectDef.ragExpect) {
        it('RAG Top-N 召回命中期望关键词（R4）', () => {
          assertRagRecall(ctx, expectDef.ragExpect, patternNames);
        });

        it('pickBookReferences 仅走 RAG 路径（R6）', () => {
          const refs = pickBookReferences(ctx, patternNames, expectDef.ragExpect.limit ?? 5);
          expect(refs.length).toBeGreaterThan(0);
          assertRagRecall(ctx, expectDef.ragExpect, patternNames);
        });
      }

      it('三合派解读可生成且摘要含关键信息', () => {
        const result = interpretChart(chart, { school: 'sanhe' });
        expect(result.summary.length).toBeGreaterThan(0);
        expect(result.mutagens).toHaveLength(4);

        if (expectDef.summaryKeywords) {
          const blob = `${result.summary} ${result.sections.map((s) => s.bullets.join(' ')).join(' ')}`;
          for (const kw of expectDef.summaryKeywords) {
            expect(blob).toContain(kw);
          }
        }

        if (expectDef.patterns.sanhe?.length) {
          expect(result.sections.find((s) => s.title === '格局')).toBeTruthy();
        }
      });

      if (expectDef.ragExpect) {
        it('规则引擎典籍参考段落非空', () => {
          const result = interpretChart(chart, { school: 'sanhe' });
          const section = result.sections.find((s) => s.title === '典籍参考');
          expect(section).toBeTruthy();
          expect(section!.bullets.length).toBeGreaterThan(0);
        });
      }

      if (expectDef.topicKeywords) {
        it('主题解读有输出', () => {
          for (const [topic, keywords] of Object.entries(expectDef.topicKeywords)) {
            const section = interpretTopic(chart, topic as 'marriage' | 'career' | 'health', {
              school: 'sanhe',
            });
            expect(section.bullets.length).toBeGreaterThan(0);
            const blob = section.bullets.join(' ');
            for (const kw of keywords) {
              expect(blob).toContain(kw);
            }
          }
        });
      }
    });
  }
});
