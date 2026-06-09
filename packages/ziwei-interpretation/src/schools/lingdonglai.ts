import type { ChartContext } from '../context/chart-context';
import { buildBookReferenceSection } from '../knowledge/book-loader';
import { buildSoulOverviewBullets } from '../knowledge/major-stars';
import { buildStarSentimentSection } from '../knowledge/star-book';
import { buildNatalMutagenReadings, summarizeMutagens } from '../rules/mutagen-natal';
import { detectPatterns } from '../rules/pattern-detector';
import { evaluateAllTopics } from '../rules/evaluator';
import type { InterpretationResult, InterpretOptions } from '../types';
import { composeResult, composePalaceInterpretation } from '../synthesizer/compose';

export function interpretLingdonglai(
  ctx: ChartContext,
  options: InterpretOptions = {}
): InterpretationResult {
  const school = 'lingdonglai' as const;
  const patterns = detectPatterns(ctx, school);
  const mutagens = buildNatalMutagenReadings(ctx, school);
  const soulBullets = buildSoulOverviewBullets(ctx);

  const sections = [
    {
      title: '命宫简论',
      bullets: soulBullets.slice(0, 4),
      evidence: [{ ruleId: 'ling-soul-brief', school, palaceIndex: ctx.soulIndex, source: '令东来' }],
    },
    {
      title: '生年四化',
      bullets: summarizeMutagens(mutagens),
      evidence: mutagens.map((m) => m.evidence),
    },
  ];

  if (patterns.length) {
    sections.unshift({
      title: '格局',
      bullets: patterns.map((p) => `【${p.name}】${p.text}`),
      evidence: patterns.map((p) => p.evidence),
    });
  } else {
    sections.push({
      title: '格局',
      bullets: ['未命中令东来精选格局库中的成格条件，可结合三方四正与四化继续分析。'],
      evidence: [{ ruleId: 'ling-no-pattern', school, source: '令东来' }],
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

  const summary = patterns.length
    ? `命中格局：${patterns.map((p) => p.name).join('、')}。${patterns[0].text}`
    : soulBullets.slice(0, 2).join(' ');

  return composeResult({
    school,
    summary,
    sections,
    patterns,
    mutagens,
    warnings: [],
    focusPalace: composePalaceInterpretation(ctx, options.focusPalaceIndex ?? ctx.soulIndex, school),
  });
}
