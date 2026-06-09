import type { ChartContext } from '../context/chart-context';
import { resolveBorrowStars } from '../compute/borrow-star';
import { mergeQueryTerms, tokenizeForRag } from './tokenizer';
import type { RagRetrieveOptions, RagRetrievalQuery } from './types';
import type { Topic } from '../types';

const TOPIC_QUERIES: Record<Exclude<Topic, 'overview'>, string> = {
  marriage: '夫妻宫 感情 婚姻 桃花 配偶',
  career: '官禄宫 事业 财帛 工作 成就',
  health: '疾厄宫 健康 疾病 体质 寿元',
};

/** 格局名 → 关联主星，辅助 BM25 召回（如紫府同宫 → 紫微、天府） */
const PATTERN_STAR_EXPANSION: Record<string, string[]> = {
  紫府同宫: ['紫微', '天府'],
  紫府朝垣: ['紫微', '天府'],
  府相朝垣: ['天府', '天相'],
  杀破狼: ['七杀', '破军', '贪狼'],
  机月同梁: ['天机', '太阴', '天同', '天梁'],
};

function expandPatternTerms(patternTerms: string[]): string[] {
  const expanded: string[] = [];
  for (const name of patternTerms) {
    expanded.push(name);
    const key = name.replace(/格$/, '');
    const stars = PATTERN_STAR_EXPANSION[name] ?? PATTERN_STAR_EXPANSION[key];
    if (stars) expanded.push(...stars);
  }
  return expanded;
}

export function buildRagQuery(
  ctx: ChartContext,
  options: RagRetrieveOptions = {}
): RagRetrievalQuery {
  const borrow = resolveBorrowStars(ctx, ctx.soulIndex);
  const soulStars = borrow.stars.length ? borrow.stars : ctx.getStarNames(ctx.soulIndex);
  const sanfangStars = ctx.getStarNamesInSanfang(ctx.soulIndex);
  const patternTerms = options.patternNames ?? [];
  const expandedPatterns = expandPatternTerms(patternTerms);
  const topic = options.topic;

  const topicText = topic && topic !== 'overview' ? TOPIC_QUERIES[topic] : '';
  const userQ = options.userQuestion?.trim() ?? '';

  const text = [
    `五行${ctx.chart.fiveElementsName}`,
    `命宫${ctx.getPalace(ctx.soulIndex).branch}`,
    soulStars.length ? `主星${soulStars.join('、')}` : '',
    patternTerms.length ? `格局${patternTerms.join('、')}` : '',
    topicText,
    userQ,
  ]
    .filter(Boolean)
    .join(' ');

  const terms = mergeQueryTerms(
    soulStars,
    sanfangStars.slice(0, 6),
    expandedPatterns,
    tokenizeForRag(text),
    topicText ? tokenizeForRag(topicText) : [],
    userQ ? tokenizeForRag(userQ) : []
  );

  return {
    text,
    terms,
    patternNames: patternTerms,
    topic,
    school: options.school,
  };
}
