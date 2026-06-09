import type { ChartContext } from '../context/chart-context';
import { resolveBorrowStars } from '../compute/borrow-star';
import { getPalaceMeaning } from '../knowledge/palace-meanings';
import { describePalaceStars } from '../knowledge/major-stars';
import { buildPalaceStarSentimentSection } from '../knowledge/star-book';
import type {
  InterpretationResult,
  PalaceInterpretation,
  SchoolId,
} from '../types';

interface ComposeParams {
  school: SchoolId;
  summary: string;
  sections: InterpretationResult['sections'];
  patterns: InterpretationResult['patterns'];
  mutagens: InterpretationResult['mutagens'];
  warnings: string[];
  palaceTransforms?: InterpretationResult['palaceTransforms'];
  selfMutagens?: InterpretationResult['selfMutagens'];
  oppositeInfluences?: InterpretationResult['oppositeInfluences'];
  focusPalace?: PalaceInterpretation;
}

export function composeResult(params: ComposeParams): InterpretationResult {
  return {
    school: params.school,
    summary: params.summary,
    sections: params.sections,
    patterns: params.patterns,
    mutagens: params.mutagens,
    palaceTransforms: params.palaceTransforms,
    selfMutagens: params.selfMutagens,
    oppositeInfluences: params.oppositeInfluences,
    warnings: params.warnings,
    focusPalace: params.focusPalace,
  };
}

export function composePalaceInterpretation(
  ctx: ChartContext,
  palaceIndex: number,
  school: SchoolId
): PalaceInterpretation {
  const palace = ctx.getPalace(palaceIndex);
  const meaning = getPalaceMeaning(palace.name);
  const borrow = resolveBorrowStars(ctx, palaceIndex);
  const starSection = buildPalaceStarSentimentSection(ctx, palaceIndex, school);
  const coreStarBullets = describePalaceStars(ctx, palaceIndex);

  const sections = [
    {
      title: '宫位主题',
      bullets: meaning
        ? [`${meaning.theme}。`, `关注：${meaning.matters.join('、')}。`]
        : [`${palace.name}：常规事项解读。`],
      evidence: [{ ruleId: 'palace-meaning', school, palaceIndex, source: '宫义' }],
    },
    starSection,
    {
      title: '主星（规则摘要）',
      bullets: coreStarBullets.length ? coreStarBullets : ['本宫主星信息不足。'],
      evidence: [{ ruleId: 'palace-stars', school, palaceIndex, stars: borrow.stars, source: '规则引擎' }],
    },
  ];

  const summary = meaning
    ? `${palace.name}（${palace.branch}）主${meaning.keywords[0] || '事项'}：${borrow.stars.join('、') || '借星'}`
    : `${palace.name}（${palace.branch}）`;

  return {
    palaceIndex,
    palaceName: palace.name,
    branch: palace.branch,
    summary,
    sections,
  };
}
