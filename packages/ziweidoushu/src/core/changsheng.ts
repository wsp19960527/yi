/**
 * 长生十二神排法
 * 根据五行局、性别、命宫位置排列长生十二神
 * 参考：《紫微斗数全书》
 */

import type { Branch, Gender, Stem } from '../types';
import type { ChangshengDivide } from './chart-options';
import { CHANGSHENG_12, FiveElementsClass } from '../data/constants';
import { fixIndex, getEarthlyBranchIndex, getHeavenlyStemIndex } from '../utils';

/**
 * 长生十二神起始位置（按五行局）
 * 《紫微斗数精成》：金长生在巳，木在亥，火在寅，水土在申
 */
const CHANGSHENG_START: Record<FiveElementsClass, Branch> = {
  [FiveElementsClass.water2nd]: '申',  // 水二局长生于申
  [FiveElementsClass.wood3rd]: '亥',   // 木三局长生于亥
  [FiveElementsClass.metal4th]: '巳',  // 金四局长生于巳
  [FiveElementsClass.earth5th]: '申',  // 土五局长生于申
  [FiveElementsClass.fire6th]: '寅'    // 火六局长生于寅
};

/**
 * 获取长生十二神排列
 * 
 * 排法规则：
 * 1. 根据五行局确定长生起始位置
 * 2. 男顺女逆（与大运顺逆不同）
 * 3. 从长生位置开始排列十二神
 * 
 * @param fiveElements 五行局
 * @param gender 性别
 * @param divide 顺逆规则：gender=男顺女逆，yinyang=阳男阴女顺
 * @param yearStem divide=yinyang 时必填
 * @returns 各宫的长生十二神（从寅宫开始）
 */
export function getChangSheng12(
  fiveElements: FiveElementsClass,
  gender: Gender,
  divide: ChangshengDivide = 'gender',
  yearStem?: Stem
): string[] {
  const isForward = resolveChangshengForward(gender, divide, yearStem);
  
  // 获取长生起始地支
  const startBranch = CHANGSHENG_START[fiveElements];
  const startIndex = getEarthlyBranchIndex(startBranch);
  
  // 转换为宫位索引（寅=0）
  const palaceStartIndex = fixIndex(startIndex - 2); // 寅地支索引是2
  
  // 排列十二神
  const result: string[] = new Array(12).fill('');
  
  for (let i = 0; i < 12; i++) {
    const changShengName = CHANGSHENG_12[i];
    let palaceIndex: number;
    
    if (isForward) {
      // 顺行
      palaceIndex = fixIndex(palaceStartIndex + i);
    } else {
      // 逆行
      palaceIndex = fixIndex(palaceStartIndex - i);
    }
    
    result[palaceIndex] = changShengName;
  }
  
  return result;
}

function resolveChangshengForward(
  gender: Gender,
  divide: ChangshengDivide,
  yearStem?: Stem
): boolean {
  if (divide === 'gender') {
    return gender === '男';
  }

  if (!yearStem) {
    throw new Error('changshengDivide=yinyang 时需要提供 yearStem');
  }

  const yearYinYang = getHeavenlyStemIndex(yearStem) % 2 === 0 ? '阳' : '阴';
  return (
    (gender === '男' && yearYinYang === '阳') ||
    (gender === '女' && yearYinYang === '阴')
  );
}

/**
 * 获取长生十二神（简化版）
 * 直接返回从命宫开始的十二神序列
 * 
 * @param fiveElements 五行局
 * @param isForward 是否顺行
 * @returns 十二神数组
 */
export function getChangSheng12Simple(
  fiveElements: FiveElementsClass,
  isForward: boolean
): string[] {
  const startBranch = CHANGSHENG_START[fiveElements];
  const startIndex = getEarthlyBranchIndex(startBranch);
  const palaceStartIndex = fixIndex(startIndex - 2);
  
  const result: string[] = new Array(12).fill('');
  
  for (let i = 0; i < 12; i++) {
    const changShengName = CHANGSHENG_12[i];
    const palaceIndex = isForward 
      ? fixIndex(palaceStartIndex + i)
      : fixIndex(palaceStartIndex - i);
    result[palaceIndex] = changShengName;
  }
  
  return result;
}

/**
 * 获取特定宫位的长生十二神
 * 
 * @param palaceIndex 宫位索引
 * @param fiveElements 五行局
 * @param gender 性别
 * @param yearStemYinYang 年干阴阳
 * @returns 长生十二神名称
 */
export function getChangShengAtPalace(
  palaceIndex: number,
  fiveElements: FiveElementsClass,
  gender: '男' | '女'
): string {
  const changSheng12 = getChangSheng12(fiveElements, gender);
  return changSheng12[palaceIndex];
}

/**
 * 根据长生十二神名称获取宫位
 * 
 * @param name 长生十二神名称
 * @param fiveElements 五行局
 * @param gender 性别
 * @param yearStemYinYang 年干阴阳
 * @returns 宫位索引，未找到返回-1
 */
export function findPalaceByChangSheng(
  name: string,
  fiveElements: FiveElementsClass,
  gender: '男' | '女'
): number {
  const changSheng12 = getChangSheng12(fiveElements, gender);
  return changSheng12.indexOf(name);
}
