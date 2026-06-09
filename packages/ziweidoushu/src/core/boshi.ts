/**
 * 博士十二神排法
 * 根据禄存位置顺布博士十二神
 * 参考：《紫微斗数全书》
 */

import type { Gender, Stem } from '../types';
import { BOSHI_12 } from '../data/constants';
import { fixIndex, getHeavenlyStemIndex } from '../utils';

/**
 * 获取博士十二神排列
 * 
 * 排法规则：
 * 1. 从禄存宫位起
 * 2. 阳男阴女顺行，阴男阳女逆行
 * 3. 博士 -> 力士 -> 青龙 -> … -> 官府
 * 
 * @param lucunIndex 禄存宫位索引（从寅宫开始，寅=0）
 * @param gender 性别
 * @param yearStem 年干（定阴阳）
 * @returns 各宫的博士十二神（从寅宫开始）
 */
export function getBoShi12(
  lucunIndex: number,
  gender: Gender,
  yearStem: Stem
): string[] {
  const yearYinYang = getHeavenlyStemIndex(yearStem) % 2 === 0 ? '阳' : '阴';
  const isForward =
    (gender === '男' && yearYinYang === '阳') ||
    (gender === '女' && yearYinYang === '阴');

  const result: string[] = new Array(12).fill('');

  for (let i = 0; i < 12; i++) {
    const boShiName = BOSHI_12[i];
    const palaceIndex = isForward
      ? fixIndex(lucunIndex + i)
      : fixIndex(lucunIndex - i);
    result[palaceIndex] = boShiName;
  }

  return result;
}

/**
 * 获取流年将前十二神
 * 
 * 排法：从流年地支起，顺行排列
 * 将星 -> 攀鞍 -> 岁驿 -> 息神 -> 华盖 -> 劫煞
 * -> 灾煞 -> 天煞 -> 指背 -> 咸池 -> 月煞 -> 亡神
 * 
 * @param yearBranchIndex 流年地支索引（子=0）
 * @returns 各宫的将前十二神（从寅宫开始）
 */
export function getJiangQian12(yearBranchIndex: number): string[] {
  const jiangQian12 = [
    '将星', '攀鞍', '岁驿', '息神', '华盖', '劫煞',
    '灾煞', '天煞', '指背', '咸池', '月煞', '亡神'
  ];
  
  const result: string[] = new Array(12).fill('');
  const startIndex = fixIndex(yearBranchIndex - 2); // 转换为宫位索引
  
  for (let i = 0; i < 12; i++) {
    const palaceIndex = fixIndex(startIndex + i);
    result[palaceIndex] = jiangQian12[i];
  }
  
  return result;
}

/**
 * 获取流年岁前十二神
 * 
 * 排法：从流年地支起，顺行排列
 * 岁建 -> 晦气 -> 丧门 -> 贯索 -> 官符 -> 小耗
 * -> 大耗 -> 龙德 -> 白虎 -> 天德 -> 吊客 -> 病符
 * 
 * @param yearBranchIndex 流年地支索引（子=0）
 * @returns 各宫的岁前十二神（从寅宫开始）
 */
export function getSuiQian12(yearBranchIndex: number): string[] {
  const suiQian12 = [
    '岁建', '晦气', '丧门', '贯索', '官符', '小耗',
    '大耗', '龙德', '白虎', '天德', '吊客', '病符'
  ];
  
  const result: string[] = new Array(12).fill('');
  const startIndex = fixIndex(yearBranchIndex - 2); // 转换为宫位索引
  
  for (let i = 0; i < 12; i++) {
    const palaceIndex = fixIndex(startIndex + i);
    result[palaceIndex] = suiQian12[i];
  }
  
  return result;
}

/**
 * 获取特定宫位的博士十二神
 * 
 * @param palaceIndex 宫位索引
 * @param lucunIndex 禄存宫位索引
 * @returns 博士十二神名称
 */
export function getBoShiAtPalace(
  palaceIndex: number,
  lucunIndex: number,
  gender: Gender,
  yearStem: Stem
): string {
  const boShi12 = getBoShi12(lucunIndex, gender, yearStem);
  return boShi12[palaceIndex];
}

/**
 * 根据博士十二神名称获取宫位
 * 
 * @param name 博士十二神名称
 * @param lucunIndex 禄存宫位索引
 * @returns 宫位索引，未找到返回-1
 */
export function findPalaceByBoShi(
  name: string,
  lucunIndex: number,
  gender: Gender,
  yearStem: Stem
): number {
  const boShi12 = getBoShi12(lucunIndex, gender, yearStem);
  return boShi12.indexOf(name);
}
