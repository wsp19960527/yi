import type { ChartContext } from '../context/chart-context';
import type { PatternHit, PatternRule, SchoolId } from '../types';
import { getPatternRules } from '../knowledge/patterns/lingdonglai';

export function detectPatterns(ctx: ChartContext, school: SchoolId): PatternHit[] {
  const rules = getPatternRules(school);
  const hits: PatternHit[] = [];

  for (const rule of rules.sort((a, b) => b.priority - a.priority)) {
    const result = rule.detect(ctx);
    if (result) hits.push(result);
  }

  return hits;
}

export function detectPatternsByRules(ctx: ChartContext, rules: PatternRule[]): PatternHit[] {
  const hits: PatternHit[] = [];
  for (const rule of rules.sort((a, b) => b.priority - a.priority)) {
    const result = rule.detect(ctx);
    if (result) hits.push(result);
  }
  return hits;
}
