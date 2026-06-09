/**
 * 排盘选项：默认对齐大德山人 / 令东来 / 张开卷一脉，其他流派通过参数切换
 */

/** 年分界：normal=正月初一，exact=立春（同 iztro yearDivide） */
export type YearDivide = 'normal' | 'exact';

/** 晚子时换日：current=不换日（大德山人），forward=换日（同 iztro dayDivide） */
export type DayDivide = 'current' | 'forward';

/** 闰月规则：nextMonth=整月按下月，split15=十五日后按下月（同 iztro fixLeap） */
export type LeapMonthRule = 'nextMonth' | 'split15';

/** 长生十二神顺逆：gender=男顺女逆，yinyang=阳男阴女顺（同 iztro） */
export type ChangshengDivide = 'gender' | 'yinyang';

/**
 * 排盘选项（未传字段使用 DEFAULT_CHART_OPTIONS）
 */
export interface ChartOptions {
  /**
   * 是否调整闰月（默认 true）
   * false 时按农历原月排盘
   */
  fixLeap?: boolean;
  /** 闰月调整规则，fixLeap=true 时生效（默认 nextMonth） */
  leapMonthRule?: LeapMonthRule;
  /** 年干支分界（默认 normal = 正月初一） */
  yearDivide?: YearDivide;
  /** 晚子时是否换日排盘（默认 current = 不换日） */
  dayDivide?: DayDivide;
  /** 长生十二神顺逆规则（默认 gender = 男顺女逆） */
  changshengDivide?: ChangshengDivide;
  /** @deprecated 使用 yearDivide，保留兼容 */
  school?: 'sanhe' | 'zhongzhou' | 'feixing';
}

export interface ResolvedChartOptions {
  fixLeap: boolean;
  leapMonthRule: LeapMonthRule;
  yearDivide: YearDivide;
  dayDivide: DayDivide;
  changshengDivide: ChangshengDivide;
}

/** 大德山人 / 令东来 / 张开卷一脉默认配置 */
export const DEFAULT_CHART_OPTIONS: ResolvedChartOptions = {
  fixLeap: true,
  leapMonthRule: 'nextMonth',
  yearDivide: 'normal',
  dayDivide: 'current',
  changshengDivide: 'gender'
};

/** 对齐 iztro 默认行为的配置 */
export const IZTRO_CHART_OPTIONS: ResolvedChartOptions = {
  fixLeap: true,
  leapMonthRule: 'split15',
  yearDivide: 'exact',
  dayDivide: 'forward',
  changshengDivide: 'yinyang'
};

export function resolveChartOptions(options: ChartOptions = {}): ResolvedChartOptions {
  return {
    fixLeap: options.fixLeap ?? DEFAULT_CHART_OPTIONS.fixLeap,
    leapMonthRule: options.leapMonthRule ?? DEFAULT_CHART_OPTIONS.leapMonthRule,
    yearDivide: options.yearDivide ?? DEFAULT_CHART_OPTIONS.yearDivide,
    dayDivide: options.dayDivide ?? DEFAULT_CHART_OPTIONS.dayDivide,
    changshengDivide: options.changshengDivide ?? DEFAULT_CHART_OPTIONS.changshengDivide
  };
}

/**
 * 计算排盘用农历月（含闰月处理）
 */
export function resolveChartLunarMonth(
  lunarMonth: number,
  lunarDay: number,
  isLeapMonth: boolean,
  isLateZi: boolean,
  options: ResolvedChartOptions
): number {
  const month = Math.abs(lunarMonth);
  if (!options.fixLeap || !isLeapMonth) {
    return month;
  }

  if (options.leapMonthRule === 'nextMonth') {
    return month === 12 ? 1 : month + 1;
  }

  // split15：闰月十六日（含）起按下月，晚子时不加（同 iztro）
  if (lunarDay > 15 && !isLateZi) {
    return month === 12 ? 1 : month + 1;
  }
  return month;
}

/**
 * 计算排盘用农历日（含晚子时换日）
 */
export function resolveChartLunarDay(
  lunarDay: number,
  isLateZi: boolean,
  options: ResolvedChartOptions
): number {
  if (options.dayDivide === 'forward' && isLateZi) {
    return lunarDay + 1;
  }
  return lunarDay;
}

/**
 * 计算时系星用时辰索引
 * current：按时支，早子/晚子均为子(0)
 * forward：晚子时用 12（同 iztro timeIndex）
 */
export function resolveChartTimeIndex(
  hour: number,
  hourBranchIndex: number,
  options: ResolvedChartOptions
): number {
  if (options.dayDivide === 'forward' && hour === 23) {
    return 12;
  }
  return hourBranchIndex;
}

export function isLateZiHour(hour: number): boolean {
  return hour === 23;
}
