/**
 * 星曜定位算法
 * 根据紫微斗数安星诀计算各星曜位置
 * 参考：《紫微斗数全书》
 */

import type { Branch, Stem } from '../types';
import {
  INDEX_TO_BRANCH,
  HEAVENLY_STEMS,
  EARTHLY_BRANCHES,
  ZIWEI_GROUP,
  TIANFU_GROUP,
  FiveElementsClass,
  FIVE_ELEMENTS_NAME,
  AUSPICIOUS_STARS,
  MALEFIC_STARS
} from '../data/constants';
import {
  fixIndex,
  branchToIndex,
  indexToBranch,
  earthlyBranchToPalaceIndex,
  palaceIndexToEarthlyBranch,
  getEarthlyBranchIndex,
  getHeavenlyStemIndex,
  getHeavenlyStemByIndex,
  forwardBranch,
  backwardBranch
} from '../utils';

/**
 * 起紫微星诀
 * 
 * 口诀：
 * 六五四三二，酉午亥辰丑，
 * 局数除日数，商数宫前走；
 * 若见数无余，便要起虎口，
 * 日数小于局，还直宫中守。
 * 
 * 算法步骤：
 * 1. 以农历出生日除以五行局数
 * 2. 若有余数，增加天数直到整除
 * 3. 商数减一作为起始位置（从寅开始数）
 * 4. 根据增加天数的奇偶决定顺逆
 * 
 * @param lunarDay 农历出生日（1-30）
 * @param fiveElements 五行局
 * @returns 紫微星和天府星的宫位索引（从寅开始，寅=0）
 */
export function getStartIndex(
  lunarDay: number,
  fiveElements: FiveElementsClass
): { ziweiIndex: number; tianfuIndex: number } {
  const fiveElementsValue = fiveElements; // 五行局数值
  
  let remainder = -1; // 余数
  let quotient: number; // 商
  let offset = -1; // 循环次数（增加的天数）
  
  do {
    offset++;
    const divisor = lunarDay + offset;
    quotient = Math.floor(divisor / fiveElementsValue);
    remainder = divisor % fiveElementsValue;
  } while (remainder !== 0);
  
  // 商数减一作为起始位置
  let ziweiIndex = quotient - 1;
  
  if (offset % 2 === 0) {
    // 循环次数为偶数，顺时针数
    ziweiIndex += offset;
  } else {
    // 循环次数为奇数，逆时针数
    ziweiIndex -= offset;
  }
  
  // 修正索引
  ziweiIndex = fixIndex(ziweiIndex);
  
  // 天府星与紫微星：从寅宫出发，逆行顺行步数相同，申宫相遇
  // 天府位置 = 12 - 紫微位置
  const tianfuIndex = fixIndex(12 - ziweiIndex);
  
  return { ziweiIndex, tianfuIndex };
}

/**
 * 定五行局
 * 纳音五行计算法：
 * - 甲乙丙丁一到五，子丑午未一来数，
 * - 寅卯申酉二上走，辰巳戌亥三为足。
 * - 干支相加多减五，五行木金水火土。
 * 
 * 天干取数：甲乙1、丙丁2、戊己3、庚辛4、壬癸5
 * 地支取数：子午丑未1、寅卯申酉2、辰戌巳亥3
 * 干支数相加，超过5者减去5，以差论之：
 * - 1 -> 木三局
 * - 2 -> 金四局
 * - 3 -> 水二局
 * - 4 -> 火六局
 * - 5 -> 土五局
 * 
 * @param heavenlyStem 命宫天干
 * @param earthlyBranch 命宫地支
 * @returns 五行局
 */
export function getFiveElementsClass(
  heavenlyStem: Stem,
  earthlyBranch: Branch
): FiveElementsClass {
  // 天干取数
  const stemNumber = Math.floor(getHeavenlyStemIndex(heavenlyStem) / 2) + 1;
  
  // 地支取数（需要先转换到标准地支索引）
  const branchIndex = getEarthlyBranchIndex(earthlyBranch);
  const branchNumber = Math.floor(fixIndex(branchIndex, 6) / 2) + 1;
  
  let index = stemNumber + branchNumber;
  while (index > 5) {
    index -= 5;
  }
  
  // 根据差值返回五行局
  const fiveElementsMap: Record<number, FiveElementsClass> = {
    1: FiveElementsClass.wood3rd,   // 木三局
    2: FiveElementsClass.metal4th,  // 金四局
    3: FiveElementsClass.water2nd,  // 水二局
    4: FiveElementsClass.fire6th,   // 火六局
    5: FiveElementsClass.earth5th   // 土五局
  };
  
  return fiveElementsMap[index];
}

/**
 * 安十四主星
 * @param solarDateStr 阳历日期字符串 YYYY-MM-DD
 * @param timeIndex 时辰索引（0-12）
 * @param fixLeap 是否修正闰月
 * @returns 各宫的主星数组（从寅宫开始）
 */
export function getMajorStar(
  lunarDay: number,
  fiveElements: FiveElementsClass
): { name: string; index: number }[] {
  const stars: { name: string; index: number }[] = [];
  const { ziweiIndex, tianfuIndex } = getStartIndex(lunarDay, fiveElements);
  
  // 安紫微星系（逆时针）
  ZIWEI_GROUP.forEach((starName, i) => {
    if (starName !== '') {
      const index = fixIndex(ziweiIndex - i);
      stars.push({ name: starName, index });
    }
  });
  
  // 安天府星系（顺时针）
  TIANFU_GROUP.forEach((starName, i) => {
    if (starName !== '') {
      const index = fixIndex(tianfuIndex + i);
      stars.push({ name: starName, index });
    }
  });
  
  return stars;
}

/**
 * 获取左辅右弼位置（按生月）
 * 口诀：辰上顺正寻左辅，戌上逆正右弼当
 * 
 * @param lunarMonth 农历月份（1-12）
 * @returns 左辅、右弼的宫位索引
 */
export function getZuoYouIndex(lunarMonth: number): { zuoIndex: number; youIndex: number } {
  // 左辅：从辰顺数到生月
  const zuoIndex = fixIndex(branchToIndex('辰') + (lunarMonth - 1));
  // 右弼：从戌逆数到生月
  const youIndex = fixIndex(branchToIndex('戌') - (lunarMonth - 1));
  
  return { zuoIndex, youIndex };
}

/**
 * 获取文昌文曲位置（按时辰）
 * 口诀：辰上顺时文曲位，戌上逆时觅文昌
 * 
 * @param timeIndex 时辰索引（0-12）
 * @returns 文昌、文曲的宫位索引
 */
export function getChangQuIndex(timeIndex: number): { changIndex: number; quIndex: number } {
  // 文曲：从辰顺数到生时
  const quIndex = fixIndex(branchToIndex('辰') + timeIndex);
  // 文昌：从戌逆数到生时
  const changIndex = fixIndex(branchToIndex('戌') - timeIndex);
  
  return { changIndex, quIndex };
}

/**
 * 获取天魁天钺位置（按年干）
 * 口诀：
 * - 甲戊庚之年丑未
 * - 乙己之年子申
 * - 辛年午寅
 * - 壬癸之年卯巳
 * - 丙丁之年亥酉
 * 
 * @param heavenlyStem 年干
 * @returns 天魁、天钺的宫位索引
 */
export function getKuiYueIndex(heavenlyStem: Stem): { kuiIndex: number; yueIndex: number } {
  let kuiIndex = -1;
  let yueIndex = -1;
  
  switch (heavenlyStem) {
    case '甲':
    case '戊':
    case '庚':
      kuiIndex = branchToIndex('丑');
      yueIndex = branchToIndex('未');
      break;
    case '乙':
    case '己':
      kuiIndex = branchToIndex('子');
      yueIndex = branchToIndex('申');
      break;
    case '辛':
      kuiIndex = branchToIndex('午');
      yueIndex = branchToIndex('寅');
      break;
    case '丙':
    case '丁':
      kuiIndex = branchToIndex('亥');
      yueIndex = branchToIndex('酉');
      break;
    case '壬':
    case '癸':
      kuiIndex = branchToIndex('卯');
      yueIndex = branchToIndex('巳');
      break;
  }
  
  return { kuiIndex, yueIndex };
}

/**
 * 获取禄存、擎羊、陀罗、天马位置（按年干支）
 * 
 * 定禄存诀：
 * - 甲禄到寅宫，乙禄居卯府。
 * - 丙戊禄在巳，丁己禄在午。
 * - 庚禄定居申，辛禄酉上补。
 * - 壬禄亥中藏，癸禄居子户。
 * 
 * 禄前擎羊，禄后陀罗
 * 
 * 天马诀（按年支）：
 * - 寅午戌流马在申
 * - 申子辰流马在寅
 * - 巳酉丑流马在亥
 * - 亥卯未流马在巳
 * 
 * @param yearStem 年干
 * @param yearBranch 年支
 * @returns 禄存、擎羊、陀罗、天马的宫位索引
 */
export function getLuYangTuoMaIndex(
  yearStem: Stem,
  yearBranch: Branch
): { luIndex: number; yangIndex: number; tuoIndex: number; maIndex: number } {
  let luIndex = -1;
  let maIndex = -1;
  
  // 定禄存
  switch (yearStem) {
    case '甲': luIndex = branchToIndex('寅'); break;
    case '乙': luIndex = branchToIndex('卯'); break;
    case '丙':
    case '戊': luIndex = branchToIndex('巳'); break;
    case '丁':
    case '己': luIndex = branchToIndex('午'); break;
    case '庚': luIndex = branchToIndex('申'); break;
    case '辛': luIndex = branchToIndex('酉'); break;
    case '壬': luIndex = branchToIndex('亥'); break;
    case '癸': luIndex = branchToIndex('子'); break;
  }
  
  // 擎羊在禄存前一位，陀罗在禄存后一位
  const yangIndex = fixIndex(luIndex + 1);
  const tuoIndex = fixIndex(luIndex - 1);
  
  // 定天马
  switch (yearBranch) {
    case '寅':
    case '午':
    case '戌':
      maIndex = branchToIndex('申');
      break;
    case '申':
    case '子':
    case '辰':
      maIndex = branchToIndex('寅');
      break;
    case '巳':
    case '酉':
    case '丑':
      maIndex = branchToIndex('亥');
      break;
    case '亥':
    case '卯':
    case '未':
      maIndex = branchToIndex('巳');
      break;
  }
  
  return { luIndex, yangIndex, tuoIndex, maIndex };
}

/**
 * 获取火星铃星位置（按年支和时辰）
 * 
 * 口诀：
 * - 申子辰人寅戌扬
 * - 寅午戌人丑卯方
 * - 巳酉丑人卯戌位
 * - 亥卯未人酉戌房
 * 
 * @param yearBranch 年支
 * @param timeIndex 时辰索引（0-12）
 * @returns 火星、铃星的宫位索引
 */
export function getHuoLingIndex(
  yearBranch: Branch,
  timeIndex: number
): { huoIndex: number; lingIndex: number } {
  let huoBase = -1;
  let lingBase = -1;
  
  switch (yearBranch) {
    case '申':
    case '子':
    case '辰':
      huoBase = branchToIndex('寅');
      lingBase = branchToIndex('戌');
      break;
    case '寅':
    case '午':
    case '戌':
      huoBase = branchToIndex('丑');
      lingBase = branchToIndex('卯');
      break;
    case '巳':
    case '酉':
    case '丑':
      huoBase = branchToIndex('卯');
      lingBase = branchToIndex('戌');
      break;
    case '亥':
    case '卯':
    case '未':
      huoBase = branchToIndex('酉');
      lingBase = branchToIndex('戌');
      break;
  }
  
  const huoIndex = fixIndex(huoBase + timeIndex);
  const lingIndex = fixIndex(lingBase + timeIndex);
  
  return { huoIndex, lingIndex };
}

/**
 * 获取地空地劫位置（按时辰）
 * 
 * 口诀：亥上子时顺安劫，逆回便是地空亡
 * 
 * @param timeIndex 时辰索引（0-12）
 * @returns 地空、地劫的宫位索引
 */
export function getKongJieIndex(timeIndex: number): { kongIndex: number; jieIndex: number } {
  const haiIndex = branchToIndex('亥');
  
  // 地劫：从亥顺数
  const jieIndex = fixIndex(haiIndex + timeIndex);
  // 地空：从亥逆数
  const kongIndex = fixIndex(haiIndex - timeIndex);
  
  return { kongIndex, jieIndex };
}

/**
 * 获取红鸾天喜位置（按年支）
 * 
 * 口诀：
 * 卯上起子逆数之，数到当生太岁支，
 * 坐守此宫红鸾位，对宫天喜不差移。
 * 
 * @param yearBranch 年支
 * @returns 红鸾、天喜的宫位索引
 */
export function getLuanXiIndex(yearBranch: Branch): { hongluanIndex: number; tianxiIndex: number } {
  // 卯上起子逆数至生年太岁支，所得地支即红鸾所在宫位的地支
  const yearIndex = getEarthlyBranchIndex(yearBranch);
  const maoIndex = getEarthlyBranchIndex('卯');
  const hongluanBranch = EARTHLY_BRANCHES[fixIndex(maoIndex - yearIndex)];
  const hongluanIndex = branchToIndex(hongluanBranch);
  const tianxiIndex = fixIndex(hongluanIndex + 6);

  return { hongluanIndex, tianxiIndex };
}

/**
 * 获取三台八座位置（按生日和左辅右弼位置）
 * 
 * 口诀：
 * - 由左辅之宫位起初一，顺行至生日安三台。
 * - 由右弼之宫位起初一，逆行至生日安八座。
 * 
 * @param lunarDay 农历日
 * @param zuoIndex 左辅宫位索引
 * @param youIndex 右弼宫位索引
 * @returns 三台、八座的宫位索引
 */
export function getSanTaiBaZuoIndex(
  lunarDay: number,
  zuoIndex: number,
  youIndex: number
): { santaiIndex: number; bazuoIndex: number } {
  const santaiIndex = fixIndex(zuoIndex + lunarDay - 1);
  const bazuoIndex = fixIndex(youIndex - (lunarDay - 1));
  
  return { santaiIndex, bazuoIndex };
}

/**
 * 获取恩光天贵位置（按生日和文昌文曲位置）
 * 
 * 口诀：
 * - 由文昌之宫位起初一，顺行至生日再退一步起恩光。
 * - 由文曲之宫位起初一，顺行至生日再退一步起天贵。
 * 
 * @param lunarDay 农历日
 * @param changIndex 文昌宫位索引
 * @param quIndex 文曲宫位索引
 * @returns 恩光、天贵的宫位索引
 */
export function getEnGuangTianGuiIndex(
  lunarDay: number,
  changIndex: number,
  quIndex: number
): { enguangIndex: number; tianguiIndex: number } {
  const enguangIndex = fixIndex(changIndex + lunarDay - 2);
  const tianguiIndex = fixIndex(quIndex + lunarDay - 2);
  
  return { enguangIndex, tianguiIndex };
}

/**
 * 获取台辅封诰位置（按时辰）
 * 
 * 台辅：从午顺数
 * 封诰：从寅顺数
 * 
 * @param timeIndex 时辰索引
 * @returns 台辅、封诰的宫位索引
 */
export function getTaiFuFengGaoIndex(timeIndex: number): { taifuIndex: number; fenggaoIndex: number } {
  const taifuIndex = fixIndex(branchToIndex('午') + timeIndex);
  const fenggaoIndex = fixIndex(branchToIndex('寅') + timeIndex);
  
  return { taifuIndex, fenggaoIndex };
}

/**
 * 获取天刑天姚位置（按生月）
 * 
 * 天刑：从酉顺数到生月
 * 天姚：从丑顺数到生月
 * 
 * @param lunarMonth 农历月份
 * @returns 天刑、天姚的宫位索引
 */
export function getTianXingTianYaoIndex(lunarMonth: number): { tianxingIndex: number; tianyaoIndex: number } {
  const tianxingIndex = fixIndex(branchToIndex('酉') + (lunarMonth - 1));
  const tianyaoIndex = fixIndex(branchToIndex('丑') + (lunarMonth - 1));
  
  return { tianxingIndex, tianyaoIndex };
}

/**
 * 获取天才天寿位置（按命宫和年支）
 * 
 * 天才：由命宫起子，顺行至本生年支安之。
 * 天寿：由身宫起子，顺行至本生年支安之。
 * 
 * @param soulIndex 命宫索引
 * @param bodyIndex 身宫索引
 * @param yearBranch 年支
 * @returns 天才、天寿的宫位索引
 */
export function getTianCaiTianShouIndex(
  soulIndex: number,
  bodyIndex: number,
  yearBranch: Branch
): { tiancaiIndex: number; tianshouIndex: number } {
  const yearIndex = getEarthlyBranchIndex(yearBranch);
  
  const tiancaiIndex = fixIndex(soulIndex + yearIndex);
  const tianshouIndex = fixIndex(bodyIndex + yearIndex);
  
  return { tiancaiIndex, tianshouIndex };
}

/**
 * 获取天伤天使位置（按性别和命宫）
 * 
 * 传统排法：
 * - 天伤在仆役宫
 * - 天使在疾厄宫
 * 
 * @param gender 性别
 * @param soulIndex 命宫索引
 * @returns 天伤、天使的宫位索引
 */
export function getTianShangTianShiIndex(
  gender: '男' | '女',
  soulIndex: number
): { tianshangIndex: number; tianshiIndex: number } {
  // 天伤在仆役宫（从命宫数第7宫）
  const tianshangIndex = fixIndex(soulIndex + 7);
  // 天使在疾厄宫（从命宫数第5宫）
  const tianshiIndex = fixIndex(soulIndex + 5);
  
  return { tianshangIndex, tianshiIndex };
}

/**
 * 获取龙池凤阁位置（按年支）
 * 
 * 龙池：从辰起子，顺行至年支
 * 凤阁：从戌起子，逆行至年支
 * 
 * @param yearBranch 年支
 * @returns 龙池、凤阁的宫位索引
 */
export function getLongChiFengGeIndex(yearBranch: Branch): { longchiIndex: number; fenggeIndex: number } {
  const yearIndex = getEarthlyBranchIndex(yearBranch);
  
  const longchiIndex = fixIndex(branchToIndex('辰') + yearIndex);
  const fenggeIndex = fixIndex(branchToIndex('戌') - yearIndex);
  
  return { longchiIndex, fenggeIndex };
}

/**
 * 获取华盖咸池位置（按年支）
 * 
 * 华盖诀：
 * - 子辰申年在辰，丑巳酉年在丑
 * - 寅午戌年在戌，卯未亥年在未
 * 
 * 咸池诀：
 * - 子辰申年在酉，丑巳酉年在午
 * - 寅午戌年在卯，卯未亥年在子
 * 
 * @param yearBranch 年支
 * @returns 华盖、咸池的宫位索引
 */
export function getHuaGaiXianChiIndex(yearBranch: Branch): { huagaiIndex: number; xianchiIndex: number } {
  let huagaiIndex = -1;
  let xianchiIndex = -1;
  
  switch (yearBranch) {
    case '子':
    case '辰':
    case '申':
      huagaiIndex = branchToIndex('辰');
      xianchiIndex = branchToIndex('酉');
      break;
    case '丑':
    case '巳':
    case '酉':
      huagaiIndex = branchToIndex('丑');
      xianchiIndex = branchToIndex('午');
      break;
    case '寅':
    case '午':
    case '戌':
      huagaiIndex = branchToIndex('戌');
      xianchiIndex = branchToIndex('卯');
      break;
    case '卯':
    case '未':
    case '亥':
      huagaiIndex = branchToIndex('未');
      xianchiIndex = branchToIndex('子');
      break;
  }
  
  return { huagaiIndex, xianchiIndex };
}

/**
 * 获取孤辰寡宿位置（按年支）
 * 
 * 口诀：
 * - 寅卯辰年安巳丑
 * - 巳午未年安申辰
 * - 申酉戌年安亥未
 * - 亥子丑年安寅戌
 * 
 * @param yearBranch 年支
 * @returns 孤辰、寡宿的宫位索引
 */
export function getGuChenGuaSuIndex(yearBranch: Branch): { guchenIndex: number; guasuIndex: number } {
  let guchenIndex = -1;
  let guasuIndex = -1;
  
  switch (yearBranch) {
    case '寅':
    case '卯':
    case '辰':
      guchenIndex = branchToIndex('巳');
      guasuIndex = branchToIndex('丑');
      break;
    case '巳':
    case '午':
    case '未':
      guchenIndex = branchToIndex('申');
      guasuIndex = branchToIndex('辰');
      break;
    case '申':
    case '酉':
    case '戌':
      guchenIndex = branchToIndex('亥');
      guasuIndex = branchToIndex('未');
      break;
    case '亥':
    case '子':
    case '丑':
      guchenIndex = branchToIndex('寅');
      guasuIndex = branchToIndex('戌');
      break;
  }
  
  return { guchenIndex, guasuIndex };
}

/**
 * 获取所有星曜位置
 * 主入口函数，整合所有星曜定位算法
 */
export function getAllStarPositions(params: {
  lunarDay: number;
  lunarMonth: number;
  fiveElements: FiveElementsClass;
  yearStem: Stem;
  yearBranch: Branch;
  timeIndex: number;
  soulIndex: number;
  bodyIndex: number;
  gender: '男' | '女';
}): Map<number, string[]> {
  const { lunarDay, lunarMonth, fiveElements, yearStem, yearBranch, timeIndex, soulIndex, bodyIndex, gender } = params;
  
  const starPositions = new Map<number, string[]>();
  
  // 初始化12宫
  for (let i = 0; i < 12; i++) {
    starPositions.set(i, []);
  }
  
  // 安放主星
  const majorStars = getMajorStar(lunarDay, fiveElements);
  majorStars.forEach(({ name, index }) => {
    starPositions.get(index)?.push(name);
  });
  
  // 获取辅星位置
  const { zuoIndex, youIndex } = getZuoYouIndex(lunarMonth);
  const { changIndex, quIndex } = getChangQuIndex(timeIndex);
  const { kuiIndex, yueIndex } = getKuiYueIndex(yearStem);
  const { luIndex, yangIndex, tuoIndex, maIndex } = getLuYangTuoMaIndex(yearStem, yearBranch);
  const { huoIndex, lingIndex } = getHuoLingIndex(yearBranch, timeIndex);
  const { kongIndex, jieIndex } = getKongJieIndex(timeIndex);
  
  // 安放辅星
  starPositions.get(zuoIndex)?.push('左辅');
  starPositions.get(youIndex)?.push('右弼');
  starPositions.get(changIndex)?.push('文昌');
  starPositions.get(quIndex)?.push('文曲');
  starPositions.get(kuiIndex)?.push('天魁');
  starPositions.get(yueIndex)?.push('天钺');
  starPositions.get(luIndex)?.push('禄存');
  starPositions.get(yangIndex)?.push('擎羊');
  starPositions.get(tuoIndex)?.push('陀罗');
  starPositions.get(maIndex)?.push('天马');
  starPositions.get(huoIndex)?.push('火星');
  starPositions.get(lingIndex)?.push('铃星');
  starPositions.get(kongIndex)?.push('地空');
  starPositions.get(jieIndex)?.push('地劫');
  
  // 安放杂曜
  const { hongluanIndex, tianxiIndex } = getLuanXiIndex(yearBranch);
  const { tianxingIndex, tianyaoIndex } = getTianXingTianYaoIndex(lunarMonth);
  const { tiancaiIndex, tianshouIndex } = getTianCaiTianShouIndex(soulIndex, bodyIndex, yearBranch);
  const { tianshangIndex, tianshiIndex } = getTianShangTianShiIndex(gender, soulIndex);
  const { longchiIndex, fenggeIndex } = getLongChiFengGeIndex(yearBranch);
  const { huagaiIndex, xianchiIndex } = getHuaGaiXianChiIndex(yearBranch);
  const { guchenIndex, guasuIndex } = getGuChenGuaSuIndex(yearBranch);
  const { taifuIndex, fenggaoIndex } = getTaiFuFengGaoIndex(timeIndex);
  const { santaiIndex, bazuoIndex } = getSanTaiBaZuoIndex(lunarDay, zuoIndex, youIndex);
  const { enguangIndex, tianguiIndex } = getEnGuangTianGuiIndex(lunarDay, changIndex, quIndex);
  
  starPositions.get(hongluanIndex)?.push('红鸾');
  starPositions.get(tianxiIndex)?.push('天喜');
  starPositions.get(tianxingIndex)?.push('天刑');
  starPositions.get(tianyaoIndex)?.push('天姚');
  starPositions.get(tiancaiIndex)?.push('天才');
  starPositions.get(tianshouIndex)?.push('天寿');
  starPositions.get(tianshangIndex)?.push('天伤');
  starPositions.get(tianshiIndex)?.push('天使');
  starPositions.get(longchiIndex)?.push('龙池');
  starPositions.get(fenggeIndex)?.push('凤阁');
  starPositions.get(huagaiIndex)?.push('华盖');
  starPositions.get(xianchiIndex)?.push('咸池');
  starPositions.get(guchenIndex)?.push('孤辰');
  starPositions.get(guasuIndex)?.push('寡宿');
  starPositions.get(taifuIndex)?.push('台辅');
  starPositions.get(fenggaoIndex)?.push('封诰');
  starPositions.get(santaiIndex)?.push('三台');
  starPositions.get(bazuoIndex)?.push('八座');
  starPositions.get(enguangIndex)?.push('恩光');
  starPositions.get(tianguiIndex)?.push('天贵');
  
  return starPositions;
}
