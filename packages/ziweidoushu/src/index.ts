/**
 * ziweidoushu - 紫微斗数排盘库
 * 
 * 功能：
 * - 根据出生信息生成完整紫微斗数命盘
 * - 包括14主星、14辅星、杂曜的完整排布
 * - 支持长生十二神、博士十二神
 * - 支持大限、小限、流年等运限计算
 * 
 * 参考：《紫微斗数全书》
 */

import { Solar, Lunar } from 'lunar-javascript';
import type {
  BirthInfo,
  Chart,
  Palace,
  Star,
  StemBranch,
  LunarDate,
  ChartOptions,
  Brightness,
  Stem,
  Branch
} from './types';
import {
  FiveElementsClass,
  MUTAGEN_TABLE,
  TIGER_RULE
} from './data/constants';
import {
  fixIndex,
  getHeavenlyStemByIndex,
  getHeavenlyStemIndex,
  getZodiac,
  getSign,
  getMutagen,
  formatDate,
  getSoul,
  getBody
} from './utils';
import {
  buildPalaceWheel,
  getSoulAndBody,
  getFiveElementsClass,
  getFiveElementsName,
  getPalaceNames,
  getHoroscope
} from './core/palace';
import {
  getAllStarPositions,
  getMajorStar,
  getStartIndex
} from './core/star-location';
import { getChangSheng12 } from './core/changsheng';
import { getBoShi12 } from './core/boshi';

// 导出类型
export type {
  BirthInfo,
  Chart,
  Palace,
  Star,
  StemBranch,
  LunarDate,
  ChartOptions,
  YinYang,
  WuXing,
  Stem,
  Branch,
  Gender,
  Brightness,
  Mutagen,
  StarType,
  StarScope,
  Decadal,
  Horoscope,
  SchoolConfig
} from './types';

// 导出常量
export {
  HEAVENLY_STEMS,
  EARTHLY_BRANCHES,
  PALACE_NAMES,
  INDEX_TO_BRANCH,
  BRANCH_TO_INDEX,
  FiveElementsClass,
  FIVE_ELEMENTS_NAME,
  MUTAGEN_TABLE,
  MAJOR_STARS,
  MINOR_STARS,
  CHANGSHENG_12,
  BOSHI_12
} from './data/constants';

// 导出工具函数
export {
  fixIndex,
  branchToIndex,
  indexToBranch,
  getMutagen,
  getZodiac,
  getSign,
  timeToIndex,
  getSoul,
  getBody
} from './utils';

// 导出核心算法
export {
  buildPalaceWheel,
  locateMingShen,
  getSoulAndBody,
  getFiveElementsClass,
  getFiveElementsName,
  getPalaceNames,
  getHoroscope
} from './core/palace';

export {
  getStartIndex,
  getFiveElementsClass as getFiveElementsClassByLocation,
  getMajorStar,
  getZuoYouIndex,
  getChangQuIndex,
  getKuiYueIndex,
  getLuYangTuoMaIndex,
  getHuoLingIndex,
  getKongJieIndex,
  getLuanXiIndex,
  getAllStarPositions
} from './core/star-location';

export { getChangSheng12 } from './core/changsheng';
export { getBoShi12 } from './core/boshi';

/**
 * 计算命盘
 * 
 * @param birth 出生信息
 * @param options 排盘选项
 * @returns 完整命盘
 */
export function computeChart(birth: BirthInfo, options: ChartOptions = {}): Chart {
  const { fixLeap = true } = options;
  
  // 1. 转换阳历到农历
  const solar = Solar.fromDate(birth.date);
  const lunar = solar.getLunar();
  
  // 2. 获取干支信息
  const yearGanZhi = lunar.getYearInGanZhi();
  const monthGanZhi = lunar.getMonthInGanZhi();
  const dayGanZhi = lunar.getDayInGanZhi();
  const timeGanZhi = lunar.getTimeInGanZhi();
  
  const yearStemBranch: StemBranch = {
    stem: yearGanZhi[0] as Stem,
    branch: yearGanZhi[1] as Branch
  };
  const monthStemBranch: StemBranch = {
    stem: monthGanZhi[0] as Stem,
    branch: monthGanZhi[1] as Branch
  };
  const dayStemBranch: StemBranch = {
    stem: dayGanZhi[0] as Stem,
    branch: dayGanZhi[1] as Branch
  };
  const hourStemBranch: StemBranch = {
    stem: timeGanZhi[0] as Stem,
    branch: timeGanZhi[1] as Branch
  };
  
  // 3. 获取农历日期信息（lunar-javascript：闰月为负月份，如闰五月为 -5）
  const rawLunarMonth = lunar.getMonth();
  const isLeapMonth = rawLunarMonth < 0;
  let lunarMonth = Math.abs(rawLunarMonth);
  const lunarDay = lunar.getDay();

  // 闰月：与集成全书、令东来等一致，排本命盘整月按下一个月推（闰五月作六月）
  if (fixLeap && isLeapMonth) {
    lunarMonth = lunarMonth === 12 ? 1 : lunarMonth + 1;
  }
  
  // 4. 计算命身宫
  const { soulIndex, bodyIndex, soulStem, soulBranch, bodyStem, bodyBranch } = getSoulAndBody({
    lunarMonth,
    birthHourBranch: hourStemBranch.branch,
    yearStem: yearStemBranch.stem
  });
  
  // 5. 计算五行局
  const fiveElements = getFiveElementsClass(soulStem, soulBranch);
  const fiveElementsName = getFiveElementsName(fiveElements);
  
  // 6. 获取大限
  const { decadals, ages } = getHoroscope({
    soulIndex,
    fiveElements,
    yearStem: yearStemBranch.stem,
    gender: birth.gender
  });
  
  // 7. 获取星曜位置
  const starPositions = getAllStarPositions({
    lunarDay,
    lunarMonth,
    fiveElements,
    yearStem: yearStemBranch.stem,
    yearBranch: yearStemBranch.branch,
    timeIndex: getHourIndex(birth.date.getHours()),
    soulIndex,
    bodyIndex,
    gender: birth.gender
  });
  
  // 8. 获取长生十二神
  const yearStemYinYang = getHeavenlyStemIndex(yearStemBranch.stem) % 2 === 0 ? '阳' : '阴';
  const changsheng12 = getChangSheng12(fiveElements, birth.gender, yearStemYinYang);
  
  // 9. 获取博士十二神（从禄存位置起）
  // 禄存位置需要根据年干确定
  let lucunIndex = 0;
  switch (yearStemBranch.stem) {
    case '甲': lucunIndex = fixIndex(0); break;  // 寅
    case '乙': lucunIndex = fixIndex(1); break;  // 卯
    case '丙':
    case '戊': lucunIndex = fixIndex(3); break;  // 巳
    case '丁':
    case '己': lucunIndex = fixIndex(4); break;  // 午
    case '庚': lucunIndex = fixIndex(6); break;  // 申
    case '辛': lucunIndex = fixIndex(7); break;  // 酉
    case '壬': lucunIndex = fixIndex(9); break;  // 亥
    case '癸': lucunIndex = fixIndex(10); break; // 子
  }
  const boshi12 = getBoShi12(lucunIndex);
  
  // 10. 构建宫位
  const palaceNames = getPalaceNames(soulIndex);
  const palaceWheel = buildPalaceWheel();
  
  // 计算寅宫的天干（用五虎遁）
  const yinStem = TIGER_RULE[yearStemBranch.stem];
  const yinStemIndex = getHeavenlyStemIndex(yinStem);
  
  const palaces: Palace[] = palaceWheel.map((pos, i) => {
    // 获取该宫位的星曜
    const starNames = starPositions.get(i) || [];
    
    // 构建星曜对象
    const majorStars: Star[] = [];
    const minorStars: Star[] = [];
    const adjectiveStars: Star[] = [];
    
    starNames.forEach(name => {
      const starType = getStarType(name);
      const star: Star = {
        name,
        type: starType,
        scope: 'origin',
        brightness: getBrightness(name, palaceNames[i]),
        mutagen: getMutagen(name, yearStemBranch.stem)
      };
      
      if (starType === 'major') {
        majorStars.push(star);
      } else if (starType === 'minor' || starType === 'lucun' || starType === 'tianma') {
        minorStars.push(star);
      } else {
        adjectiveStars.push(star);
      }
    });
    
    // 计算该宫位的天干：寅宫天干 + 宫位索引
    const palaceStem = getHeavenlyStemByIndex(fixIndex(yinStemIndex + i, 10));
    
    return {
      index: i,
      name: palaceNames[i],
      stem: palaceStem,
      branch: pos.branch,
      majorStars,
      minorStars,
      adjectiveStars,
      changsheng12: changsheng12[i],
      boshi12: boshi12[i],
      decadal: decadals[i] || undefined,
      ages: ages[i],
      isSoulPalace: i === soulIndex,
      isBodyPalace: i === bodyIndex
    };
  });
  
  // 11. 构建完整命盘
  const chart: Chart = {
    gender: birth.gender,
    solarDate: formatDate(birth.date),
    lunarDate: {
      year: lunar.getYear(),
      month: Math.abs(rawLunarMonth),
      day: lunar.getDay(),
      isLeap: isLeapMonth
    },
    yearStemBranch,
    monthStemBranch,
    dayStemBranch,
    hourStemBranch,
    soul: getSoul(soulBranch),
    body: getBody(yearStemBranch.branch),
    fiveElementsClass: fiveElements,
    fiveElementsName,
    soulIndex,
    bodyIndex,
    palaces,
    zodiac: getZodiac(yearStemBranch.branch),
    sign: getSign(birth.date.getMonth() + 1, birth.date.getDate())
  };
  
  return chart;
}

/**
 * 获取时辰索引
 * @param hour 小时（0-23）
 * @returns 时辰索引（0-12）
 */
function getHourIndex(hour: number): number {
  if (hour === 0) return 0;      // 早子时
  if (hour === 23) return 12;    // 晚子时
  return Math.floor((hour + 1) / 2); // 丑时=1, 寅时=2, ...
}

/**
 * 获取星曜类型
 * @param name 星曜名称
 * @returns 类型
 */
function getStarType(name: string): Star['type'] {
  const majorStars = ['紫微', '天机', '太阳', '武曲', '天同', '廉贞', '天府', '太阴', '贪狼', '巨门', '天相', '天梁', '七杀', '破军'];
  const minorStars = ['左辅', '右弼', '天魁', '天钺', '文昌', '文曲', '擎羊', '陀罗', '火星', '铃星', '地空', '地劫'];
  
  if (majorStars.includes(name)) return 'major';
  if (minorStars.includes(name)) return 'minor';
  if (name === '禄存') return 'lucun';
  if (name === '天马') return 'tianma';
  return 'adjective';
}

/**
 * 获取星曜亮度
 * @param starName 星曜名称
 * @param palaceName 宫位名称
 * @returns 亮度
 */
function getBrightness(starName: string, palaceName: string): Brightness | undefined {
  const brightnessMap: Record<string, Record<string, Brightness>> = {
    '紫微': { '命宫': 'miao', '官禄宫': 'wang', '福德宫': 'wang' },
    '天机': { '命宫': 'wang', '迁移宫': 'wang', '兄弟宫': 'li' },
    '太阳': { '官禄宫': 'miao', '迁移宫': 'wang', '夫妻宫': 'li' },
    '武曲': { '财帛宫': 'miao', '官禄宫': 'wang', '田宅宫': 'li' },
    '天同': { '福德宫': 'miao', '子女宫': 'wang' },
    '廉贞': { '官禄宫': 'wang', '迁移宫': 'li', '夫妻宫': 'ji' },
    '天府': { '田宅宫': 'miao', '福德宫': 'wang' },
    '太阴': { '田宅宫': 'miao', '夫妻宫': 'wang', '子女宫': 'wang' },
    '贪狼': { '迁移宫': 'wang', '仆役宫': 'wang' },
    '巨门': { '夫妻宫': 'li', '迁移宫': 'li', '官禄宫': 'ji' },
    '天相': { '官禄宫': 'miao', '仆役宫': 'wang' },
    '天梁': { '福德宫': 'miao', '父母宫': 'wang' },
    '七杀': { '迁移宫': 'li', '官禄宫': 'li' },
    '破军': { '迁移宫': 'xian', '财帛宫': 'li', '田宅宫': 'ji' },
    '左辅': { '命宫': 'wang', '官禄宫': 'wang', '福德宫': 'miao' },
    '右弼': { '命宫': 'wang', '田宅宫': 'wang', '福德宫': 'miao' },
    '天魁': { '命宫': 'miao', '官禄宫': 'wang' },
    '天钺': { '福德宫': 'miao', '夫妻宫': 'wang' },
    '文昌': { '命宫': 'wang', '官禄宫': 'miao' },
    '文曲': { '夫妻宫': 'miao', '田宅宫': 'wang' },
    '禄存': { '命宫': 'miao', '财帛宫': 'miao' }
  };
  
  return brightnessMap[starName]?.[palaceName];
}

// 默认导出
export default {
  computeChart
};
