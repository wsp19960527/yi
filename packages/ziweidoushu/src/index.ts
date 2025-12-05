import type { BirthInfo, Chart, Palace } from './types';
import { getGanZhiFromDate } from './utils/lunar';
import { buildPalaceWheel, locateMingShen } from './core/palace';
export { placeStars } from './core/place-stars';
export { mapYearStemTransformations } from './core/transform';
export { computeFlyStarPaths } from './core/flystar';
export { mergeTransformSets, mapMonthStemTransformations, mapDayStemTransformations, mapHourStemTransformations } from './core/transform';
export { buildDecades, buildYears } from './core/fortune';
export { analyze } from './core/analyze';
export { sanfangIndices, oppositeIndex, jiaGongIndices, relationOf } from './core/relations';
export { computeStrength } from './core/flystar-weight';
export { analyzeTopic } from './core/topics';
export { buildDecadesWithConfig } from './core/fortune';

export function computeChart(birth: BirthInfo): Chart {
  const gz = getGanZhiFromDate(birth.date);
  const wheel = buildPalaceWheel();
  const { mingIndex, shenIndex } = locateMingShen(gz.lunarMonth, gz.hour.branch);
  const palaces: Palace[] = wheel.map((pos) => ({
    index: pos.index,
    name: pos.name,
    branch: pos.branch,
    stars: [],
    isMing: pos.index === mingIndex || undefined,
    isShen: pos.index === shenIndex || undefined,
  }));
  return {
    stemBranchYear: gz.year,
    stemBranchMonth: gz.month,
    stemBranchDay: gz.day,
    stemBranchHour: gz.hour,
    palaces,
  };
}

export type { BirthInfo, Chart };
