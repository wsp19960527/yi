import type { ChartContext } from '../context/chart-context';
import {
  computePalaceTransforms,
  detectOppositeInfluences,
  detectSelfMutagens,
  getPalaceTransformSummary,
} from '../compute/palace-transforms';
import { buildSoulOverviewBullets } from '../knowledge/major-stars';
import { buildNatalMutagenReadings, summarizeMutagens } from '../rules/mutagen-natal';
import type { InterpretationResult, InterpretOptions } from '../types';
import { composeResult, composePalaceInterpretation } from '../synthesizer/compose';
import { interpretSanhe } from './sanhe';

const FEIXING_WARNINGS = [
  '本版本未覆盖：叠化、多级飞化、体用等飞星进阶概念。',
];

export function interpretFeixing(
  ctx: ChartContext,
  options: InterpretOptions = {}
): InterpretationResult {
  const base = interpretSanhe(ctx, options);
  const school = 'feixing' as const;

  const palaceTransforms = computePalaceTransforms(ctx);
  const selfMutagens = detectSelfMutagens(ctx);
  const oppositeInfluences = detectOppositeInfluences(ctx);

  const soulTransform = palaceTransforms.find((t) => t.palaceIndex === ctx.soulIndex);
  const sections = [...base.sections];

  sections.push({
    title: '宫干四化（命宫）',
    bullets: soulTransform ? [getPalaceTransformSummary(soulTransform)] : ['命宫宫干四化待查'],
    evidence: [{ ruleId: 'feixing-palace-stem', school, palaceIndex: ctx.soulIndex, source: '飞星派' }],
  });

  if (selfMutagens.length) {
    sections.push({
      title: '自化',
      bullets: selfMutagens.slice(0, 8).map((r) => `${r.palaceName}：${r.text}`),
      evidence: selfMutagens.slice(0, 8).map((r) => r.evidence),
    });
  }

  if (oppositeInfluences.length) {
    sections.push({
      title: '对宫飞入',
      bullets: oppositeInfluences.slice(0, 8).map((r) => `${r.palaceName}：${r.text}`),
      evidence: oppositeInfluences.slice(0, 8).map((r) => r.evidence),
    });
  }

  const soulBullets = buildSoulOverviewBullets(ctx);
  const summary = `${soulBullets[0] || ''} 飞星视角下宜重点关注宫干四化与自化。`.trim();

  return composeResult({
    school,
    summary,
    sections,
    patterns: base.patterns,
    mutagens: buildNatalMutagenReadings(ctx, school),
    palaceTransforms,
    selfMutagens,
    oppositeInfluences,
    warnings: FEIXING_WARNINGS,
    focusPalace: composePalaceInterpretation(ctx, options.focusPalaceIndex ?? ctx.soulIndex, school),
  });
}
