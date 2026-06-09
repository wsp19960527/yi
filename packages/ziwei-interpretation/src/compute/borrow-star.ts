import type { ChartContext } from '../context/chart-context';

export interface BorrowStarResult {
  stars: string[];
  borrowed: boolean;
  sourcePalaceIndex: number;
  sourcePalaceName: string;
  note?: string;
}

export function resolveBorrowStars(ctx: ChartContext, palaceIndex: number): BorrowStarResult {
  const palace = ctx.getPalace(palaceIndex);
  const { stars, borrowed, sourcePalaceIndex } = ctx.getEffectiveMajorStars(palaceIndex);
  const sourcePalace = ctx.getPalace(sourcePalaceIndex);

  if (!borrowed) {
    return {
      stars,
      borrowed: false,
      sourcePalaceIndex,
      sourcePalaceName: palace.name,
    };
  }

  return {
    stars,
    borrowed: true,
    sourcePalaceIndex,
    sourcePalaceName: sourcePalace.name,
    note: `${palace.name}无主星，借对宫${sourcePalace.name}主星：${stars.join('、') || '无'}`,
  };
}
