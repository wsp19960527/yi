import type { Brightness, Mutagen } from '@ziweidoushu/core';
import type { ChartContext } from '../context/chart-context';
import type { Evidence, InterpretSection, SchoolId, Topic } from '../types';

type TopicPhrase = Exclude<Topic, 'overview'>;

export type PhraseRule = {
  text: string;
  when?: {
    /** 同一宫位内同时出现 */
    samePalaceCombo?: string[][];
    /** 在主题相关宫位三方四正内会齐 */
    sanfangCombo?: string[][];
    /** 生年化忌涉及这些星 */
    requireTransformJi?: string[];
    minGoodBrightness?: number;
    maxWarnBrightness?: number;
    focusBrightness?: Record<string, Brightness>;
  };
};

export const TOPIC_PHRASES: Record<TopicPhrase, PhraseRule[]> = {
  marriage: [
    { text: '昌曲同宫，婚姻沟通顺畅', when: { samePalaceCombo: [['文昌', '文曲']] } },
    { text: '左右同宫，伴侣助力强', when: { samePalaceCombo: [['左辅', '右弼']] } },
    { text: '杀破狼在三方，感情波折需务实', when: { sanfangCombo: [['七杀', '破军', '贪狼']] } },
    { text: '四化忌涉及巨门，口舌是非需防', when: { requireTransformJi: ['巨门'] } },
  ],
  career: [
    { text: '紫府同宫，官路稳定晋升', when: { samePalaceCombo: [['紫微', '天府']] } },
    { text: '昌曲会照，科名与学识并进', when: { sanfangCombo: [['文昌', '文曲']] } },
    { text: '四化忌涉及廉贞，制度冲突需谨慎', when: { requireTransformJi: ['廉贞'] } },
  ],
  health: [
    { text: '铃火在三方，注意急性炎症与血光', when: { sanfangCombo: [['铃星', '火星']] } },
    { text: '四化忌涉及太阳，心血消耗需关注', when: { requireTransformJi: ['太阳'] } },
  ],
};

const TOPIC_META: Record<TopicPhrase, { title: string; focusPalaceNames: string[] }> = {
  marriage: { title: '感情婚姻', focusPalaceNames: ['命宫', '夫妻', '福德'] },
  career: { title: '事业', focusPalaceNames: ['命宫', '官禄', '迁移'] },
  health: { title: '健康', focusPalaceNames: ['命宫', '疾厄', '福德'] },
};

const GOOD_BRIGHTNESS = new Set<Brightness>(['miao', 'wang', 'li']);

function getFocusIndices(ctx: ChartContext, topic: TopicPhrase): number[] {
  const indices = new Set<number>();
  for (const name of TOPIC_META[topic].focusPalaceNames) {
    const palace = ctx.chart.palaces.find((p) => p.name === name);
    if (!palace) continue;
    for (const idx of ctx.getSanfangIndices(palace.index)) {
      indices.add(idx);
    }
  }
  return [...indices];
}

function starsInPalaces(ctx: ChartContext, indices: number[]): string[] {
  const names = new Set<string>();
  for (const idx of indices) {
    ctx.getStarNames(idx).forEach((n) => names.add(n));
  }
  return [...names];
}

function hasSamePalaceCombo(ctx: ChartContext, indices: number[], combo: string[]): boolean {
  return indices.some((idx) => ctx.hasStarsInPalace(idx, combo));
}

function hasSanfangCombo(ctx: ChartContext, indices: number[], combo: string[]): boolean {
  const pool = starsInPalaces(ctx, indices);
  return combo.every((s) => pool.includes(s));
}

function hasTransformJi(ctx: ChartContext, stars: string[]): boolean {
  return ctx.getNatalMutagens().some((m) => m.type === 'ji' && stars.includes(m.star));
}

function countGoodBrightness(ctx: ChartContext, indices: number[]): number {
  let count = 0;
  for (const idx of indices) {
    for (const star of ctx.getAllStars(idx)) {
      if (star.brightness && GOOD_BRIGHTNESS.has(star.brightness)) count++;
    }
  }
  return count;
}

function evaluateRule(ctx: ChartContext, rule: PhraseRule, indices: number[]): boolean {
  const when = rule.when;
  if (!when) return true;

  if (when.samePalaceCombo?.length) {
    if (!when.samePalaceCombo.some((combo) => hasSamePalaceCombo(ctx, indices, combo))) {
      return false;
    }
  }

  if (when.sanfangCombo?.length) {
    if (!when.sanfangCombo.some((combo) => hasSanfangCombo(ctx, indices, combo))) {
      return false;
    }
  }

  if (when.requireTransformJi?.length) {
    if (!hasTransformJi(ctx, when.requireTransformJi)) return false;
  }

  if (when.minGoodBrightness !== undefined) {
    if (countGoodBrightness(ctx, indices) < when.minGoodBrightness) return false;
  }

  return true;
}

export function evaluateTopic(ctx: ChartContext, topic: TopicPhrase, school: SchoolId): InterpretSection {
  const meta = TOPIC_META[topic];
  const indices = getFocusIndices(ctx, topic);
  const matched: { text: string; ruleId: string }[] = [];

  TOPIC_PHRASES[topic].forEach((rule, index) => {
    if (evaluateRule(ctx, rule, indices)) {
      matched.push({ text: rule.text, ruleId: `topic-${topic}-${index}` });
    }
  });

  const bullets =
    matched.length > 0
      ? matched.map((m) => m.text)
      : [`${meta.title}方面暂未命中典型规则，宜结合${meta.focusPalaceNames.join('、')}宫主星与四化细看。`];

  return {
    title: meta.title,
    bullets,
    evidence:
      matched.length > 0
        ? matched.map((m) => ({
            ruleId: m.ruleId,
            school,
            source: '主题规则',
          }))
        : [{ ruleId: `topic-${topic}-fallback`, school, source: '主题规则' }],
  };
}

export function evaluateAllTopics(ctx: ChartContext, school: SchoolId): InterpretSection[] {
  const topics: TopicPhrase[] = ['marriage', 'career', 'health'];
  return topics.map((t) => evaluateTopic(ctx, t, school));
}

export function interpretTopicSection(
  ctx: ChartContext,
  topic: TopicPhrase,
  school: SchoolId
): InterpretSection {
  return evaluateTopic(ctx, topic, school);
}
