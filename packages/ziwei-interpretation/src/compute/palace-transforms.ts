import type { Mutagen, Stem } from '@ziweidoushu/core';
import { getStemTransforms } from '@ziweidoushu/core';
import type { ChartContext } from '../context/chart-context';
import type {
  OppositeInfluenceReading,
  PalaceStemTransform,
  SelfMutagenReading,
} from '../types';

const MUTAGEN_KEYS: Mutagen[] = ['lu', 'quan', 'ke', 'ji'];

const OPPOSITE_TEMPLATES: Record<Mutagen, string> = {
  lu: '对宫化禄入本宫{star}，有资源或机缘倾向照入此宫。',
  quan: '对宫化权入本宫{star}，此宫事项易有主导或压力并存之象。',
  ke: '对宫化科入本宫{star}，利于名声、学习或规则层面的助力。',
  ji: '对宫化忌入本宫{star}，此宫宜注意反复、阻滞或心理负担。',
};

const SELF_TEMPLATES: Record<Mutagen, string> = {
  lu: '{star}自化禄，本宫事项有自发投入、资源消耗或回报并存的倾向。',
  quan: '{star}自化权，本宫易自我要求提高，主观掌控感增强。',
  ke: '{star}自化科，本宫重视名声、规则或学习，宜循序渐进。',
  ji: '{star}自化忌，本宫宜防反复纠结、执念或隐性压力。',
};

function buildPalaceTransform(ctx: ChartContext, palaceIndex: number): PalaceStemTransform {
  const palace = ctx.getPalace(palaceIndex);
  const set = getStemTransforms(palace.stem);
  return {
    palaceIndex,
    palaceName: palace.name,
    stem: palace.stem,
    lu: set.lu,
    quan: set.quan,
    ke: set.ke,
    ji: set.ji,
  };
}

export function computePalaceTransforms(ctx: ChartContext): PalaceStemTransform[] {
  return ctx.chart.palaces.map((p) => buildPalaceTransform(ctx, p.index));
}

export function detectSelfMutagens(ctx: ChartContext): SelfMutagenReading[] {
  const readings: SelfMutagenReading[] = [];

  for (const palace of ctx.chart.palaces) {
    const transform = getStemTransforms(palace.stem);
    for (const type of MUTAGEN_KEYS) {
      for (const star of transform[type]) {
        if (!ctx.getStarNames(palace.index).includes(star)) continue;
        readings.push({
          palaceIndex: palace.index,
          palaceName: palace.name,
          star,
          type,
          text: SELF_TEMPLATES[type].replace('{star}', star),
          evidence: {
            ruleId: `feixing-self-${type}`,
            school: 'feixing',
            palaceIndex: palace.index,
            stars: [star],
            source: '宫干四化·自化',
          },
        });
      }
    }
  }

  return readings;
}

export function detectOppositeInfluences(ctx: ChartContext): OppositeInfluenceReading[] {
  const readings: OppositeInfluenceReading[] = [];

  for (const palace of ctx.chart.palaces) {
    const oppositeIdx = ctx.getOppositeIndex(palace.index);
    const oppositePalace = ctx.getPalace(oppositeIdx);
    const transform = getStemTransforms(oppositePalace.stem);

    for (const type of MUTAGEN_KEYS) {
      for (const star of transform[type]) {
        if (!ctx.getStarNames(palace.index).includes(star)) continue;
        readings.push({
          palaceIndex: palace.index,
          palaceName: palace.name,
          oppositePalaceIndex: oppositeIdx,
          star,
          type,
          text: OPPOSITE_TEMPLATES[type].replace('{star}', star),
          evidence: {
            ruleId: `feixing-opposite-${type}`,
            school: 'feixing',
            palaceIndex: palace.index,
            stars: [star],
            relation: '对宫',
            source: '对宫宫干四化飞入',
          },
        });
      }
    }
  }

  return readings;
}

export function getPalaceTransformSummary(transform: PalaceStemTransform): string {
  const parts: string[] = [];
  if (transform.lu.length) parts.push(`化禄：${transform.lu.join('、')}`);
  if (transform.quan.length) parts.push(`化权：${transform.quan.join('、')}`);
  if (transform.ke.length) parts.push(`化科：${transform.ke.join('、')}`);
  if (transform.ji.length) parts.push(`化忌：${transform.ji.join('、')}`);
  return parts.length ? `${transform.stem}干 ${parts.join('；')}` : `${transform.stem}干`;
}

export function getStemTransformStars(stem: Stem): Record<Mutagen, string[]> {
  return getStemTransforms(stem);
}
