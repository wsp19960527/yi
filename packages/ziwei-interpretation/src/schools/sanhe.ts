import type { ChartContext } from '../context/chart-context';
import { aggregateSanfang } from '../compute/sanfang';
import { getPalaceMeaning } from '../knowledge/palace-meanings';
import { buildBookReferenceSection } from '../knowledge/book-loader';
import { buildSoulOverviewBullets, describePalaceStars } from '../knowledge/major-stars';
import { buildStarSentimentSection } from '../knowledge/star-book';
import { buildNatalMutagenReadings, summarizeMutagens } from '../rules/mutagen-natal';
import { detectPatterns } from '../rules/pattern-detector';
import { evaluateAllTopics } from '../rules/evaluator';
import type { InterpretationResult, InterpretOptions, PalaceInterpretation } from '../types';
import { composeResult, composePalaceInterpretation } from '../synthesizer/compose';

export function interpretSanhe(
  ctx: ChartContext,
  options: InterpretOptions = {}
): InterpretationResult {
  const school = 'sanhe' as const;
  const soulIdx = options.focusPalaceIndex ?? ctx.soulIndex;
  const patterns = detectPatterns(ctx, school);
  const mutagens = buildNatalMutagenReadings(ctx, school);
  const sanfang = aggregateSanfang(ctx, ctx.soulIndex);
  const soulBullets = buildSoulOverviewBullets(ctx);
  const mingMeaning = getPalaceMeaning('命宫');

  const sections = [
    {
      title: '命宫总论',
      bullets: soulBullets,
      evidence: [{ ruleId: 'sanhe-soul-overview', school, palaceIndex: ctx.soulIndex, source: '三合派' }],
    },
    {
      title: '生年四化',
      bullets: summarizeMutagens(mutagens),
      evidence: mutagens.map((m) => m.evidence),
    },
    {
      title: '三方四正',
      bullets: [
        `命宫三方四正主星：${sanfang.majorStarSummary.join('、') || '无'}`,
        `会照星曜较全，宜结合${mingMeaning?.theme || '整体运势'}综合判断。`,
      ],
      evidence: [{ ruleId: 'sanhe-sanfang', school, palaceIndex: ctx.soulIndex, relation: '三方' as const, source: '三合派' }],
    },
  ];

  if (patterns.length) {
    sections.push({
      title: '格局',
      bullets: patterns.map((p) => `${p.name}：${p.text}`),
      evidence: patterns.map((p) => p.evidence),
    });
  }

  sections.push(buildStarSentimentSection(ctx, school));

  const bookSection = buildBookReferenceSection(
    ctx,
    school,
    patterns.map((p) => p.name)
  );
  if (bookSection.bullets.length) {
    sections.push(bookSection);
  }

  sections.push(...evaluateAllTopics(ctx, school));

  const summary = soulBullets.slice(0, 2).join(' ');

  return composeResult({
    school,
    summary,
    sections,
    patterns,
    mutagens,
    warnings: [],
    focusPalace: options.focusPalaceIndex !== undefined
      ? composePalaceInterpretation(ctx, options.focusPalaceIndex, school)
      : composePalaceInterpretation(ctx, soulIdx, school),
  });
}

export function interpretPalaceSanhe(
  ctx: ChartContext,
  palaceIndex: number
): PalaceInterpretation {
  return composePalaceInterpretation(ctx, palaceIndex, 'sanhe');
}
