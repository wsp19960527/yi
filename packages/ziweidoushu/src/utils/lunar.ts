import { Solar } from 'lunar-javascript';
import type { StemBranch, Stem, Branch } from '../types';

function splitGanZhi(s: string): StemBranch {
  const stem = s.charAt(0) as Stem;
  const branch = s.charAt(1) as Branch;
  return { stem, branch };
}

export type GanZhiSet = {
  year: StemBranch;
  month: StemBranch;
  day: StemBranch;
  hour: StemBranch;
  lunarMonth: number;
  lunarDay: number;
};

export function getGanZhiFromDate(date: Date): GanZhiSet {
  const y = date.getFullYear();
  const m = date.getMonth() + 1;
  const d = date.getDate();
  const solar = Solar.fromYmdHms(y, m, d, date.getHours(), date.getMinutes(), date.getSeconds());
  const lunar = solar.getLunar();
  return {
    year: splitGanZhi(lunar.getYearInGanZhi()),
    month: splitGanZhi(lunar.getMonthInGanZhi()),
    day: splitGanZhi(lunar.getDayInGanZhi()),
    hour: splitGanZhi(lunar.getTimeInGanZhi()),
    lunarMonth: lunar.getMonth(),
    lunarDay: lunar.getDay(),
  };
}

export const hourBranches: Branch[] = [
  '子',
  '丑',
  '寅',
  '卯',
  '辰',
  '巳',
  '午',
  '未',
  '申',
  '酉',
  '戌',
  '亥',
];

export function branchIndex(branch: Branch): number {
  return hourBranches.indexOf(branch);
}