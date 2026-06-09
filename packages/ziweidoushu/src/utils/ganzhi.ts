import { Solar } from 'lunar-javascript';
import type { Stem, Branch, StemBranch } from '../types';
import type { ResolvedChartOptions } from '../core/chart-options';
import { isLateZiHour } from '../core/chart-options';

function splitGanZhi(ganZhi: string): StemBranch {
  return {
    stem: ganZhi.charAt(0) as Stem,
    branch: ganZhi.charAt(1) as Branch
  };
}

export interface ResolvedGanZhi {
  yearStemBranch: StemBranch;
  monthStemBranch: StemBranch;
  dayStemBranch: StemBranch;
  hourStemBranch: StemBranch;
}

/**
 * 按排盘选项解析四柱干支
 */
export function resolveGanZhi(
  date: Date,
  options: ResolvedChartOptions
): ResolvedGanZhi {
  const y = date.getFullYear();
  const m = date.getMonth() + 1;
  const d = date.getDate();
  const h = date.getHours();
  const solar = Solar.fromYmdHms(y, m, d, h, date.getMinutes(), date.getSeconds());
  const lunar = solar.getLunar();

  const yearGanZhi =
    options.yearDivide === 'exact'
      ? lunar.getYearInGanZhiByLiChun()
      : lunar.getYearInGanZhi();

  const useNextDayPillar =
    options.dayDivide === 'forward' && isLateZiHour(h);

  let dayGanZhi: string;
  let hourGanZhi: string;

  if (useNextDayPillar) {
    const nextLunar = solar.next(1).getLunar();
    dayGanZhi = nextLunar.getDayInGanZhi();
    // 换日后按次日早子时取时柱（同 iztro forward）
    hourGanZhi = nextLunar.getTimeInGanZhi();
  } else {
    dayGanZhi = lunar.getDayInGanZhi();
    hourGanZhi = lunar.getTimeInGanZhi();
  }

  return {
    yearStemBranch: splitGanZhi(yearGanZhi),
    monthStemBranch: splitGanZhi(lunar.getMonthInGanZhi()),
    dayStemBranch: splitGanZhi(dayGanZhi),
    hourStemBranch: splitGanZhi(hourGanZhi)
  };
}
