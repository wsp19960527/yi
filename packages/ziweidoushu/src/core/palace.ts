/**
 * 宫位计算核心
 * 包括命宫身宫定位、五行局计算、宫位名称排列、大限计算等
 */

import type { Branch, Stem, StemBranch } from '../types';
import {
  PALACE_NAMES,
  INDEX_TO_BRANCH,
  TIGER_RULE,
  FiveElementsClass,
  FIVE_ELEMENTS_NAME,
  GENDER_YIN_YANG
} from '../data/constants';
import {
  fixIndex,
  branchToIndex,
  indexToBranch,
  getEarthlyBranchIndex,
  getHeavenlyStemIndex,
  getHeavenlyStemByIndex
} from '../utils';

/**
 * 宫位位置定义
 */
export interface PalacePosition {
  index: number;      // 宫位索引（从寅开始，寅=0）
  name: string;       // 宫位名称
  branch: Branch;     // 地支
}

/**
 * 命身宫位置
 */
export interface SoulAndBody {
  soulIndex: number;  // 命宫索引
  bodyIndex: number;  // 身宫索引
  soulBranch: Branch; // 命宫地支
  bodyBranch: Branch; // 身宫地支
  soulStem: Stem;     // 命宫天干
  bodyStem: Stem;     // 身宫天干
}

/**
 * 大限定义
 */
export interface Decadal {
  range: [number, number];  // 年龄段 [起始, 结束]
  stem: Stem;               // 天干
  branch: Branch;           // 地支
}

/**
 * 构建十二宫位
 * 紫微斗数以寅宫为第一宫，顺时针排列
 * @returns 十二宫位数组
 */
export function buildPalaceWheel(): PalacePosition[] {
  return PALACE_NAMES.map((name, index) => ({
    index,
    name,
    branch: INDEX_TO_BRANCH[index]
  }));
}

/**
 * 安命身宫诀
 * 
 * 口诀：
 * 寅起正月，顺数至生月，逆数生时为命宫。
 * 寅起正月，顺数至生月，顺数生时为身宫。
 * 
 * 算法步骤：
 * 1. 寅起为正月，顺数至生月
 * 2. 从该位置起子时
 * 3. 逆数到生时为命宫
 * 4. 顺数到生时为身宫
 * 
 * @param lunarMonth 农历月份（1-12）
 * @param birthHourBranch 出生时辰地支
 * @returns 命宫和身宫的索引
 */
export function locateMingShen(
  lunarMonth: number,
  birthHourBranch: Branch
): { mingIndex: number; shenIndex: number } {
  // 寅起为正月，第1个月在寅（宫位索引0）
  // 寅(0)->卯(1)->辰(2)->巳(3)->午(4)->未(5)->申(6)->酉(7)->戌(8)->亥(9)->子(10)->丑(11)
  const monthPos = (lunarMonth - 1) % 12;
  
  // 地支标准顺序：子(0)、丑(1)、寅(2)、卯(3)、辰(4)、巳(5)、午(6)、未(7)、申(8)、酉(9)、戌(10)、亥(11)
  // 从该宫起子时，逆数到生时为命宫
  // 时辰距离：从子(0)到生时的步数
  const hourIndex = getEarthlyBranchIndex(birthHourBranch); // 0-11
  const hourOffset = hourIndex; // 从子到生时的距离（子=0, 丑=1, ..., 戌=10）
  
  // 逆回安命：从生月起逆数 hourOffset 步
  const mingIndex = fixIndex(monthPos - hourOffset);
  // 顺安身：从生月起顺数 hourOffset 步
  const shenIndex = fixIndex(monthPos + hourOffset);
  
  return { mingIndex, shenIndex };
}

/**
 * 获取命身宫完整信息
 * 
 * @param params 排盘参数
 * @returns 命身宫信息
 */
export function getSoulAndBody(params: {
  lunarMonth: number;
  birthHourBranch: Branch;
  yearStem: Stem;
}): SoulAndBody {
  const { lunarMonth, birthHourBranch, yearStem } = params;
  
  // 定位命宫身宫
  const { mingIndex, shenIndex } = locateMingShen(lunarMonth, birthHourBranch);
  
  // 获取地支
  const soulBranch = indexToBranch(mingIndex);
  const bodyBranch = indexToBranch(shenIndex);
  
  // 用五虎遁取得寅宫的天干
  const startStem = TIGER_RULE[yearStem];
  const startStemIndex = getHeavenlyStemIndex(startStem);
  
  // 获取命宫天干（寅宫天干 + 命宫索引）
  const soulStemIndex = fixIndex(startStemIndex + mingIndex, 10);
  const soulStem = getHeavenlyStemByIndex(soulStemIndex);
  
  // 获取身宫天干
  const bodyStemIndex = fixIndex(startStemIndex + shenIndex, 10);
  const bodyStem = getHeavenlyStemByIndex(bodyStemIndex);
  
  return {
    soulIndex: mingIndex,
    bodyIndex: shenIndex,
    soulBranch,
    bodyBranch,
    soulStem,
    bodyStem
  };
}

/**
 * 定五行局（纳音五行法）
 * 
 * 纳音五行计算口诀：
 * 甲乙丙丁一到五，子丑午未一来数，
 * 寅卯申酉二上走，辰巳戌亥三为足。
 * 干支相加多减五，五行木金水火土。
 * 
 * 天干取数：甲乙1、丙丁2、戊己3、庚辛4、壬癸5
 * 地支取数：子午丑未1、寅卯申酉2、辰戌巳亥3
 * 干支数相加，超过5减5：
 * - 1 -> 木三局
 * - 2 -> 金四局
 * - 3 -> 水二局
 * - 4 -> 火六局
 * - 5 -> 土五局
 * 
 * @param heavenlyStem 天干
 * @param earthlyBranch 地支
 * @returns 五行局
 */
export function getFiveElementsClass(
  heavenlyStem: Stem,
  earthlyBranch: Branch
): FiveElementsClass {
  // 天干取数
  const stemIndex = getHeavenlyStemIndex(heavenlyStem);
  const stemNumber = Math.floor(stemIndex / 2) + 1;
  
  // 地支取数
  const branchIndex = getEarthlyBranchIndex(earthlyBranch);
  const branchNumber = Math.floor(fixIndex(branchIndex, 6) / 2) + 1;
  
  let result = stemNumber + branchNumber;
  while (result > 5) {
    result -= 5;
  }
  
  // 根据结果返回五行局
  const fiveElementsMap: Record<number, FiveElementsClass> = {
    1: FiveElementsClass.wood3rd,   // 木三局
    2: FiveElementsClass.metal4th,  // 金四局
    3: FiveElementsClass.water2nd,  // 水二局
    4: FiveElementsClass.fire6th,   // 火六局
    5: FiveElementsClass.earth5th   // 土五局
  };
  
  return fiveElementsMap[result];
}

/**
 * 获取五行局名称
 * @param fiveElements 五行局
 * @returns 名称
 */
export function getFiveElementsName(fiveElements: FiveElementsClass): string {
  return FIVE_ELEMENTS_NAME[fiveElements];
}

/**
 * 获取从命宫开始的宫位名称数组
 * 
 * @param soulIndex 命宫索引
 * @returns 宫位名称数组（从寅宫开始）
 */
export function getPalaceNames(soulIndex: number): string[] {
  const names: string[] = [];
  
  for (let i = 0; i < 12; i++) {
    // 从命宫起逆时针排十二宫名（兄在命前一支，父母在命后一支）
    const idx = fixIndex(soulIndex - i);
    names[i] = PALACE_NAMES[idx];
  }
  
  return names;
}

/**
 * 获取从指定宫位开始的宫位名称
 * 
 * @param fromIndex 起始宫位索引
 * @returns 宫位名称数组（从fromIndex开始顺行）
 */
export function getPalaceNamesFrom(fromIndex: number): string[] {
  const names: string[] = [];
  
  for (let i = 0; i < 12; i++) {
    const idx = fixIndex(fromIndex + i);
    names.push(PALACE_NAMES[idx]);
  }
  
  return names;
}

/**
 * 起大限
 * 
 * 口诀：
 * 大限由命宫起，阳男阴女顺行；
 * 阴男阳女逆行，每十年过一宫限。
 * 
 * @param params 起限参数
 * @returns 各宫的大限信息（从寅宫开始）
 */
export function getHoroscope(params: {
  soulIndex: number;        // 命宫索引
  fiveElements: FiveElementsClass;  // 五行局
  yearStem: Stem;           // 年干
  gender: '男' | '女';       // 性别
}): { decadals: (Decadal | null)[]; ages: number[][] } {
  const { soulIndex, fiveElements, yearStem, gender } = params;
  
  const decadals: (Decadal | null)[] = new Array(12).fill(null);
  const ages: number[][] = new Array(12).fill([]).map(() => []);
  
  // 确定顺逆
  // 阳男阴女顺行，阴男阳女逆行
  const yearYinYang = getHeavenlyStemIndex(yearStem) % 2 === 0 ? '阳' : '阴';
  const isForward = (gender === '男' && yearYinYang === '阳') ||
                    (gender === '女' && yearYinYang === '阴');
  
  // 起始年龄 = 五行局数
  const startAge = fiveElements;
  
  // 用五虎遁获取大限起始天干
  const startStem = TIGER_RULE[yearStem];
  const startStemIndex = getHeavenlyStemIndex(startStem);
  
  for (let i = 0; i < 12; i++) {
    // 顺行：命→父→福…（PALACE 索引 0,11,10… → 地支递增）
    // 逆行：命→兄→夫…（PALACE 索引 0,1,2… → 地支递减）
    let idx: number;
    if (isForward) {
      idx = fixIndex(soulIndex + i);
    } else {
      idx = fixIndex(soulIndex - i);
    }
    
    // 大限年龄段
    const rangeStart = startAge + i * 10;
    const rangeEnd = rangeStart + 9;
    
    // 大限干支
    const stemIndex = fixIndex(startStemIndex + idx, 10);
    const branchIndex = fixIndex(idx + 2); // 寅=2
    
    decadals[idx] = {
      range: [rangeStart, rangeEnd],
      stem: getHeavenlyStemByIndex(stemIndex),
      branch: INDEX_TO_BRANCH[idx]
    };
  }

  return { decadals, ages };
}

/**
 * 小限起点宫（生年三合库支的对宫）
 * 寅午戌→辰，申子辰→戌，亥卯未→丑，巳酉丑→未
 */
export function getMinorLimitStartIndex(yearBranch: Branch): number {
  switch (yearBranch) {
    case '寅':
    case '午':
    case '戌':
      return branchToIndex('辰');
    case '申':
    case '子':
    case '辰':
      return branchToIndex('戌');
    case '亥':
    case '卯':
    case '未':
      return branchToIndex('丑');
    case '巳':
    case '酉':
    case '丑':
      return branchToIndex('未');
  }
}

/**
 * 起小限岁数（虚岁）
 * 不论阴阳，男顺女逆；从小限宫起一岁，一年行一宫
 */
export function getMinorLimitAges(params: {
  yearBranch: Branch;
  gender: '男' | '女';
  maxAge?: number;
}): number[][] {
  const { yearBranch, gender, maxAge = 120 } = params;
  const startIndex = getMinorLimitStartIndex(yearBranch);
  const isForward = gender === '男';
  const ages: number[][] = new Array(12).fill(null).map(() => []);

  for (let age = 1; age <= maxAge; age++) {
    const offset = age - 1;
    const idx = isForward
      ? fixIndex(startIndex + offset)
      : fixIndex(startIndex - offset);
    ages[idx].push(age);
  }

  return ages;
}

/**
 * 获取指定虚岁的小限宫位
 */
export function getMinorLimitPalaceForAge(params: {
  age: number;
  yearBranch: Branch;
  gender: '男' | '女';
}): number {
  const { age, yearBranch, gender } = params;
  if (age < 1) {
    return getMinorLimitStartIndex(yearBranch);
  }
  const startIndex = getMinorLimitStartIndex(yearBranch);
  const isForward = gender === '男';
  const offset = age - 1;
  return isForward
    ? fixIndex(startIndex + offset)
    : fixIndex(startIndex - offset);
}

/**
 * 获取小限宫位（给定流年地支时的行限宫，与本命小限过宫法不同）
 * @deprecated 请优先使用 getMinorLimitPalaceForAge
 */
export function getAgePalace(params: {
  yearBranch: Branch;       // 年支
  gender: '男' | '女';       // 性别
  currentYearBranch: Branch // 流年地支
}): number {
  const { yearBranch, gender, currentYearBranch } = params;
  
  const yearIndex = getEarthlyBranchIndex(yearBranch);
  const currentIndex = getEarthlyBranchIndex(currentYearBranch);
  
  // 阳男阴女顺行，阴男阳女逆行
  const yearYinYang = yearIndex % 2 === 0 ? '阳' : '阴';
  const isForward = (gender === '男' && yearYinYang === '阳') ||
                    (gender === '女' && yearYinYang === '阴');
  
  // 计算差值
  let diff: number;
  if (isForward) {
    diff = fixIndex(currentIndex - yearIndex);
  } else {
    diff = fixIndex(yearIndex - currentIndex);
  }
  
  // 转换为宫位索引
  return fixIndex(diff - 2); // 子=0 -> 子=10（宫位索引）
}

/**
 * 获取流年宫位
 * 流年地支所在宫位
 * 
 * @param currentYearBranch 流年地支
 * @returns 宫位索引
 */
export function getYearlyPalace(currentYearBranch: Branch): number {
  const index = getEarthlyBranchIndex(currentYearBranch);
  return fixIndex(index - 2); // 转换为宫位索引（寅=0）
}

/**
 * 获取流月宫位
 * 
 * 流月计算：流年地支逆数到生月，再从该宫位顺数到生时，为正月所在宫位
 * 
 * @param params 参数
 * @returns 流月宫位索引
 */
export function getMonthlyPalace(params: {
  currentYearBranch: Branch;  // 流年地支
  lunarMonth: number;         // 农历生月
  birthHourBranch: Branch;    // 出生时辰地支
}): number {
  const { currentYearBranch, lunarMonth, birthHourBranch } = params;
  
  const yearIndex = getEarthlyBranchIndex(currentYearBranch);
  const hourIndex = getEarthlyBranchIndex(birthHourBranch);
  
  // 流年地支逆数到生月
  const baseIndex = fixIndex(yearIndex - (lunarMonth - 1));
  
  // 再顺数到生时
  const monthIndex = fixIndex(baseIndex + hourIndex);
  
  return fixIndex(monthIndex - 2); // 转换为宫位索引
}

/**
 * 获取流日宫位
 * 从流月宫位顺数到流日
 * 
 * @param monthlyPalaceIndex 流月宫位索引
 * @param lunarDay 农历日
 * @returns 流日宫位索引
 */
export function getDailyPalace(monthlyPalaceIndex: number, lunarDay: number): number {
  return fixIndex(monthlyPalaceIndex + lunarDay - 1);
}

/**
 * 获取流时宫位
 * 从流日宫位顺数到流时
 * 
 * @param dailyPalaceIndex 流日宫位索引
 * @param hourBranch 时辰地支
 * @returns 流时宫位索引
 */
export function getHourlyPalace(dailyPalaceIndex: number, hourBranch: Branch): number {
  const hourIndex = getEarthlyBranchIndex(hourBranch);
  return fixIndex(dailyPalaceIndex + hourIndex);
}
