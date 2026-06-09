import type { StarProperties } from '../../types/Star';
import { StarPropertiesExtractor } from './extractor';

let cache: Map<string, Partial<StarProperties>> | null = null;

function getCache(): Map<string, Partial<StarProperties>> {
  if (!cache) {
    cache = StarPropertiesExtractor.extractCompleteStarProperties();
  }
  return cache;
}

/** 获取十四主星的结构化性质描述 */
export function getMajorStarProperties(starName: string): Partial<StarProperties> | undefined {
  return getCache().get(starName);
}
