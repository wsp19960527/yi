import type { Branch } from '../types';

export const palaceNames = [
  '命宫',
  '兄弟宫',
  '夫妻宫',
  '子女宫',
  '财帛宫',
  '疾厄宫',
  '迁移宫',
  '仆役宫',
  '官禄宫',
  '田宅宫',
  '福德宫',
  '父母宫',
] as const;

export const branchesOrderFromYin: Branch[] = [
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
  '子',
  '丑',
];

export type PalacePosition = {
  index: number;
  branch: Branch;
  name: (typeof palaceNames)[number];
};

export function buildPalaceWheel(): PalacePosition[] {
  return branchesOrderFromYin.map((b, i) => ({ index: i, branch: b, name: palaceNames[i] }));
}

// 斗柄建寅起正月，数至生月顺流行，子时起数生时止，逆回安命顺安身
export function locateMingShen(lunarMonth: number, birthHourBranch: Branch) {
  // 寅起数到生月（1-12）
  const monthPos = (lunarMonth - 1) % 12; // 寅起，第1个月在寅
  // 从该宫起子时，逆时针数至生时止为命宫；顺时针数至生时止为身宫
  const ziIndex = 0; // 子时序号基准
  const hourOrder = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥'] as Branch[];
  const hourIdx = hourOrder.indexOf(birthHourBranch);
  const delta = (hourIdx - ziIndex + 12) % 12;
  const mingIndex = (monthPos - delta + 12) % 12; // 逆回安命
  const shenIndex = (monthPos + delta) % 12; // 顺安身
  return { mingIndex, shenIndex };
}