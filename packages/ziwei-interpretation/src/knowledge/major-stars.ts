import { getMajorStarProperties, getBrightnessLabel } from '@ziweidoushu/core';
import type { ChartContext } from '../context/chart-context';
import { resolveBorrowStars } from '../compute/borrow-star';

export function describeMajorStar(starName: string, palaceIndex: number): string {
  const props = getMajorStarProperties(starName);
  if (!props) return `${starName}：主星性质待补充。`;

  const brightness = getBrightnessLabel(starName, palaceIndex);
  const parts = [`${starName}${brightness ? `（${brightness}）` : ''}：${props.function || ''}`];
  if (props.personality?.length) {
    parts.push(`性格倾向：${props.personality.slice(0, 3).join('、')}`);
  }
  return parts.join('；');
}

export function describePalaceStars(ctx: ChartContext, palaceIndex: number): string[] {
  const borrow = resolveBorrowStars(ctx, palaceIndex);
  const bullets: string[] = [];

  if (borrow.borrowed) {
    bullets.push(borrow.note || '');
  }

  if (borrow.stars.length === 0) {
    bullets.push('本宫无主星，需借对宫或看三方四正。');
    return bullets.filter(Boolean);
  }

  for (const name of borrow.stars) {
    bullets.push(describeMajorStar(name, borrow.borrowed ? borrow.sourcePalaceIndex : palaceIndex));
  }

  return bullets.filter(Boolean);
}

export function buildSoulOverviewBullets(ctx: ChartContext): string[] {
  const soulIdx = ctx.soulIndex;
  const borrow = resolveBorrowStars(ctx, soulIdx);
  const bullets = describePalaceStars(ctx, soulIdx);

  bullets.unshift(
    `命主${ctx.chart.soul}，身主${ctx.chart.body}，五行${ctx.chart.fiveElementsName}。`
  );

  if (borrow.stars.length) {
    bullets.push(`命宫主星组合：${borrow.stars.join('、')}。`);
  }

  return bullets;
}
