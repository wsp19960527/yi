/**
 * 通用工具函数
 */

import type { Branch, Stem } from '../types';
import {
  EARTHLY_BRANCHES,
  BRANCH_TO_INDEX,
  INDEX_TO_BRANCH,
  HEAVENLY_STEMS,
  MUTAGEN_TABLE
} from '../data/constants';

/**
 * 修正索引，确保在有效循环范围内
 * @param index 原始索引
 * @param cycle 循环周期，默认为12
 * @returns 修正后的索引
 */
export function fixIndex(index: number, cycle: number = 12): number {
  return ((index % cycle) + cycle) % cycle;
}

/**
 * 将地支转换为索引（从寅宫开始，寅=0）
 * @param branch 地支名称或索引
 * @returns 宫位索引
 */
export function branchToIndex(branch: Branch | number): number {
  if (typeof branch === 'number') {
    return fixIndex(branch);
  }
  return BRANCH_TO_INDEX[branch];
}

/**
 * 将索引转换为地支（从寅宫开始，寅=0）
 * @param index 宫位索引
 * @returns 地支名称
 */
export function indexToBranch(index: number): Branch {
  return INDEX_TO_BRANCH[fixIndex(index)];
}

/**
 * 将标准地支顺序（子=0）转换为宫位顺序（寅=0）
 * @param index 标准地支索引
 * @returns 宫位地支索引
 */
export function earthlyBranchToPalaceIndex(index: number): number {
  // 子丑寅卯辰巳午未申酉戌亥
  // 对应 10 11 0 1 2 3 4 5 6 7 8 9
  return fixIndex(index - 2);
}

/**
 * 将宫位索引转换为标准地支索引
 * @param palaceIndex 宫位索引（寅=0）
 * @returns 标准地支索引（子=0）
 */
export function palaceIndexToEarthlyBranch(palaceIndex: number): number {
  return fixIndex(palaceIndex + 2);
}

/**
 * 获取地支的地支索引（子=0）
 * @param branch 地支
 * @returns 标准索引
 */
export function getEarthlyBranchIndex(branch: Branch): number {
  return EARTHLY_BRANCHES.indexOf(branch);
}

/**
 * 根据索引获取地支
 * @param index 标准索引（子=0）
 * @returns 地支
 */
export function getEarthlyBranchByIndex(index: number): Branch {
  return EARTHLY_BRANCHES[fixIndex(index, 12)];
}

/**
 * 获取天干的天干索引
 * @param stem 天干
 * @returns 索引
 */
export function getHeavenlyStemIndex(stem: Stem): number {
  return HEAVENLY_STEMS.indexOf(stem);
}

/**
 * 根据索引获取天干
 * @param index 索引
 * @returns 天干
 */
export function getHeavenlyStemByIndex(index: number): Stem {
  return HEAVENLY_STEMS[fixIndex(index, 10)];
}

/**
 * 获取星曜的四化
 * @param starName 星曜名称
 * @param stem 年干
 * @returns 四化类型或undefined
 */
export function getMutagen(starName: string, stem: Stem): 'lu' | 'quan' | 'ke' | 'ji' | undefined {
  const mutagen = MUTAGEN_TABLE[stem];
  if (!mutagen) return undefined;
  
  if (mutagen.lu === starName) return 'lu';
  if (mutagen.quan === starName) return 'quan';
  if (mutagen.ke === starName) return 'ke';
  if (mutagen.ji === starName) return 'ji';
  
  return undefined;
}

/**
 * 将时间转换为时辰索引
 * @param hour 小时（0-23）
 * @param minute 分钟（0-59）
 * @returns 时辰索引（0-12）
 */
export function timeToIndex(hour: number, minute: number = 0): number {
  // 早子时 00:00-01:00 -> 0
  // 丑时 01:00-03:00 -> 1
  // ...
  // 亥时 21:00-23:00 -> 11
  // 晚子时 23:00-00:00 -> 12
  
  if (hour === 0 && minute < 60) {
    return 0; // 早子时
  } else if (hour === 23) {
    return 12; // 晚子时
  } else {
    // 丑时(1-2) -> 1, 寅时(3-4) -> 2, ...
    return Math.floor((hour + 1) / 2);
  }
}

/**
 * 根据时辰索引获取小时
 * @param index 时辰索引
 * @returns 起始小时
 */
export function indexToHour(index: number): number {
  if (index === 0) return 0; // 早子时
  if (index === 12) return 23; // 晚子时
  return index * 2 - 1; // 丑时=1, 寅时=3, ...
}

/**
 * 计算两地支之间的顺数距离
 * @param from 起始地支
 * @param to 目标地支
 * @returns 距离（0-11）
 */
export function forwardDistance(from: Branch, to: Branch): number {
  const fromIdx = getEarthlyBranchIndex(from);
  const toIdx = getEarthlyBranchIndex(to);
  return fixIndex(toIdx - fromIdx);
}

/**
 * 计算两地支之间的逆数距离
 * @param from 起始地支
 * @param to 目标地支
 * @returns 距离（0-11）
 */
export function backwardDistance(from: Branch, to: Branch): number {
  const fromIdx = getEarthlyBranchIndex(from);
  const toIdx = getEarthlyBranchIndex(to);
  return fixIndex(fromIdx - toIdx);
}

/**
 * 顺数地支
 * @param from 起始地支
 * @param steps 步数
 * @returns 目标地支
 */
export function forwardBranch(from: Branch, steps: number): Branch {
  const fromIdx = getEarthlyBranchIndex(from);
  return EARTHLY_BRANCHES[fixIndex(fromIdx + steps)];
}

/**
 * 逆数地支
 * @param from 起始地支
 * @param steps 步数
 * @returns 目标地支
 */
export function backwardBranch(from: Branch, steps: number): Branch {
  const fromIdx = getEarthlyBranchIndex(from);
  return EARTHLY_BRANCHES[fixIndex(fromIdx - steps)];
}

/**
 * 获取星座
 * @param month 月份（1-12）
 * @param day 日期（1-31）
 * @returns 星座名称
 */
export function getSign(month: number, day: number): string {
  // 星座分界日期（每个星座的起始日）
  const signDates = [
    { month: 1, day: 20, sign: '水瓶座' },    // 1月20日开始
    { month: 2, day: 19, sign: '双鱼座' },    // 2月19日开始
    { month: 3, day: 21, sign: '白羊座' },    // 3月21日开始
    { month: 4, day: 20, sign: '金牛座' },    // 4月20日开始
    { month: 5, day: 21, sign: '双子座' },    // 5月21日开始
    { month: 6, day: 22, sign: '巨蟹座' },    // 6月22日开始
    { month: 7, day: 23, sign: '狮子座' },    // 7月23日开始
    { month: 8, day: 23, sign: '处女座' },    // 8月23日开始
    { month: 9, day: 23, sign: '天秤座' },    // 9月23日开始
    { month: 10, day: 24, sign: '天蝎座' },   // 10月24日开始
    { month: 11, day: 23, sign: '射手座' },   // 11月23日开始
    { month: 12, day: 22, sign: '摩羯座' }    // 12月22日开始
  ];
  
  // 从后往前查找，找到第一个小于等于当前日期的星座
  for (let i = signDates.length - 1; i >= 0; i--) {
    const sd = signDates[i];
    if (month > sd.month || (month === sd.month && day >= sd.day)) {
      return sd.sign;
    }
  }
  
  // 如果都不符合，返回摩羯座（12月22日-1月19日）
  return '摩羯座';
}

/**
 * 获取生肖
 * @param yearBranch 年支
 * @returns 生肖
 */
export function getZodiac(yearBranch: Branch): string {
  const zodiacMap: Record<Branch, string> = {
    '子': '鼠', '丑': '牛', '寅': '虎', '卯': '兔',
    '辰': '龙', '巳': '蛇', '午': '马', '未': '羊',
    '申': '猴', '酉': '鸡', '戌': '狗', '亥': '猪'
  };
  return zodiacMap[yearBranch];
}

/**
 * 闰月用于本命排盘时的月份
 * @deprecated 请使用 resolveChartLunarMonth（core/chart-options）
 */
export function adjustLeapMonth(
  lunarMonth: number,
  _lunarDay: number,
  isLeapMonth: boolean
): number {
  if (!isLeapMonth) return lunarMonth;
  return lunarMonth === 12 ? 1 : lunarMonth + 1;
}

/**
 * 获取命主（命宫地支对应的星曜）
 * @param palaceBranch 命宫地支
 * @returns 命主星曜
 */
export function getSoul(palaceBranch: Branch): string {
  const soulMap: Record<Branch, string> = {
    '子': '贪狼', '丑': '巨门', '寅': '禄存', '卯': '文曲',
    '辰': '廉贞', '巳': '武曲', '午': '破军', '未': '武曲',
    '申': '廉贞', '酉': '文曲', '戌': '禄存', '亥': '巨门'
  };
  return soulMap[palaceBranch];
}

/**
 * 获取身主（生年地支对应的星曜）
 * 诀：子铃，丑相，寅梁，卯同，辰昌，巳机，午火，未相，申梁，酉同，戌昌，亥机
 */
export function getBody(yearBranch: Branch): string {
  const bodyMap: Record<Branch, string> = {
    '子': '铃星',
    '丑': '天相',
    '寅': '天梁',
    '卯': '天同',
    '辰': '文昌',
    '巳': '天机',
    '午': '火星',
    '未': '天相',
    '申': '天梁',
    '酉': '天同',
    '戌': '文昌',
    '亥': '天机'
  };
  return bodyMap[yearBranch];
}

/**
 * 深拷贝对象
 * @param obj 对象
 * @returns 拷贝
 */
export function deepClone<T>(obj: T): T {
  return JSON.parse(JSON.stringify(obj));
}

/**
 * 格式化日期
 * @param date Date对象
 * @returns YYYY-MM-DD格式字符串
 */
export function formatDate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/**
 * 格式化日期时间
 * @param date Date对象
 * @returns YYYY-MM-DD HH:mm:ss格式字符串
 */
export function formatDateTime(date: Date): string {
  const dateStr = formatDate(date);
  const h = String(date.getHours()).padStart(2, '0');
  const m = String(date.getMinutes()).padStart(2, '0');
  const s = String(date.getSeconds()).padStart(2, '0');
  return `${dateStr} ${h}:${m}:${s}`;
}
