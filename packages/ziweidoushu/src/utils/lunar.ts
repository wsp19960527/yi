import { Solar, Lunar } from 'lunar-javascript';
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

/** 取指定公历年的流年干支（以农历年界，取年中日期避免春节前后歧义） */
export function getYearStemBranchFromYear(year: number): StemBranch {
  return splitGanZhi(Solar.fromYmd(year, 7, 1).getLunar().getYearInGanZhi() as string);
}

/** 取指定公历年的流年地支（以农历年界，取年中日期避免春节前后歧义） */
export function getYearBranchFromYear(year: number): Branch {
  return getYearStemBranchFromYear(year).branch;
}

export type BirthCalendar = 'solar' | 'lunar';

/** 校验农历年月日是否合法（含闰月） */
export function validateLunarYmd(
  year: number,
  month: number,
  day: number,
  isLeapMonth = false
): boolean {
  if (month < 1 || month > 12 || day < 1) return false;
  try {
    const lunarMonth = isLeapMonth ? -month : month;
    Lunar.fromYmd(year, lunarMonth, day);
    return true;
  } catch {
    return false;
  }
}

/** 校验阳历年月日 */
export function validateSolarYmd(year: number, month: number, day: number): boolean {
  if (month < 1 || month > 12 || day < 1) return false;
  const test = new Date(year, month - 1, day);
  return (
    test.getFullYear() === year &&
    test.getMonth() === month - 1 &&
    test.getDate() === day
  );
}

/**
 * 将出生日期解析为用于排盘的 JS Date（含时辰小时）
 * 农历模式：按输入的农历年月日转换，而非当作阳历
 */
export function resolveBirthDate(params: {
  calendar: BirthCalendar;
  year: number;
  month: number;
  day: number;
  hour: number;
  isLeapMonth?: boolean;
}): Date {
  const { calendar, year, month, day, hour, isLeapMonth = false } = params;

  if (calendar === 'solar') {
    if (!validateSolarYmd(year, month, day)) {
      throw new Error('invalid solar date');
    }
    return new Date(year, month - 1, day, hour, 0, 0);
  }

  if (!validateLunarYmd(year, month, day, isLeapMonth)) {
    throw new Error('invalid lunar date');
  }

  const lunarMonth = isLeapMonth ? -month : month;
  const solar = Lunar.fromYmd(year, lunarMonth, day).getSolar();
  return new Date(solar.getYear(), solar.getMonth() - 1, solar.getDay(), hour, 0, 0);
}