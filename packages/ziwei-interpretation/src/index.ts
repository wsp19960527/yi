import type { Chart } from '@ziweidoushu/core';
import { createChartContext } from './context/chart-context';
import { interpretFeixing } from './schools/feixing';
import { interpretLingdonglai } from './schools/lingdonglai';
import { interpretPalaceSanhe, interpretSanhe } from './schools/sanhe';
import type {
  InterpretationResult,
  InterpretOptions,
  PalaceInterpretation,
  SchoolId,
} from './types';

export * from './types';
export { createChartContext, ChartContext } from './context/chart-context';
export { detectPatterns } from './rules/pattern-detector';
export { LINGDONGLAI_PATTERNS } from './knowledge/patterns/lingdonglai';
export { PALACE_MEANINGS, getPalaceMeaning } from './knowledge/palace-meanings';
export {
  loadBookSources,
  loadBookSnippets,
  loadBookCaseCandidates,
  findSnippetsByKeyword,
  findSnippetsForStars,
  findSnippetsForPattern,
  pickBookReferences,
  buildBookReferenceBullets,
  buildBookReferenceSection,
  formatSnippetCitation,
} from './knowledge/book-loader';
export {
  INTERPRETATION_STARS,
  isCatalogStar,
  sortCatalogStars,
} from './knowledge/star-catalog';
export type { InterpretationStar } from './knowledge/star-catalog';
export {
  pickStarReading,
  collectChartStars,
  buildStarSentimentSection,
  buildPalaceStarSentimentSection,
  listStarsWithBookCorpus,
  formatStarReadingBullet,
} from './knowledge/star-book';
export type { StarBookReading } from './knowledge/star-book';
export {
  buildStarProfileView,
  buildPalaceProfileView,
  formatStarProfileForTooltip,
  formatPalaceProfileForTooltip,
  getSynthesizedStarProfile,
  getSynthesizedPalaceProfile,
  listSynthesizedStarNames,
} from './knowledge/profile-loader';
export type { StarProfileView, PalaceProfileView } from './knowledge/profile-loader';
export type { BookSource, BookSnippet, BookCaseCandidate } from './knowledge/book-loader';
export {
  computePalaceTransforms,
  detectSelfMutagens,
  detectOppositeInfluences,
} from './compute/palace-transforms';
export { interpretTopic, evaluateAllTopics, TOPIC_PHRASES } from './rules/topic';
export { retrieveBookContext, formatRagCitation, getRagCorpus } from './rag/retrieve';
export { buildRagQuery } from './rag/context-builder';
export type { RagHit, RagChunk, RagRetrieveOptions } from './rag/types';
/**
 * @deprecated Phase 2 迁至 @ziweidoushu/agent-api，Phase 1 请勿在新代码中使用
 */
export { interpretChartWithAgent, retrieveForChart } from './agent/interpret-agent';
/**
 * @deprecated Phase 2 迁至 @ziweidoushu/agent-api
 */
export { resolveLlmConfig } from './agent/llm-provider';
/** @deprecated Phase 2 迁至 @ziweidoushu/agent-api */
export type { LlmConfig } from './agent/llm-provider';

const DEFAULT_SCHOOL: SchoolId = 'sanhe';

function runSchool(ctx: ReturnType<typeof createChartContext>, options: InterpretOptions): InterpretationResult {
  const school = options.school ?? DEFAULT_SCHOOL;
  switch (school) {
    case 'feixing':
      return interpretFeixing(ctx, options);
    case 'lingdonglai':
      return interpretLingdonglai(ctx, options);
    case 'sanhe':
    default:
      return interpretSanhe(ctx, options);
  }
}

/** 解读整张命盘 */
export function interpretChart(chart: Chart, options: InterpretOptions = {}): InterpretationResult {
  const ctx = createChartContext(chart);
  return runSchool(ctx, options);
}

/** 解读单个宫位 */
export function interpretPalace(
  chart: Chart,
  palaceIndex: number,
  options: Omit<InterpretOptions, 'focusPalaceIndex'> = {}
): PalaceInterpretation {
  const ctx = createChartContext(chart);
  const school = options.school ?? DEFAULT_SCHOOL;
  const full = runSchool(ctx, { ...options, focusPalaceIndex: palaceIndex, school });
  return full.focusPalace ?? interpretPalaceSanhe(ctx, palaceIndex);
}

export default {
  interpretChart,
  interpretPalace,
};
