import type { ChartContext } from '../context/chart-context';

export interface SanfangAggregation {
  centerIndex: number;
  centerName: string;
  palaces: Array<{
    index: number;
    name: string;
    majorStars: string[];
    allStars: string[];
  }>;
  majorStarSummary: string[];
  allStarSummary: string[];
}

export function aggregateSanfang(ctx: ChartContext, centerIndex: number): SanfangAggregation {
  const indices = ctx.getSanfangIndices(centerIndex);
  const palaces = indices.map((index) => {
    const palace = ctx.getPalace(index);
    return {
      index,
      name: palace.name,
      majorStars: ctx.getMajorStarNames(index),
      allStars: ctx.getStarNames(index),
    };
  });

  const majorSet = new Set<string>();
  const allSet = new Set<string>();
  for (const p of palaces) {
    p.majorStars.forEach((s) => majorSet.add(s));
    p.allStars.forEach((s) => allSet.add(s));
  }

  return {
    centerIndex,
    centerName: ctx.getPalace(centerIndex).name,
    palaces,
    majorStarSummary: [...majorSet],
    allStarSummary: [...allSet],
  };
}
