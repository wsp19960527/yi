import type { Stem, Branch, StemBranch } from '../types';

export const stems: Stem[] = ['甲', '乙', '丙', '丁', '戊', '己', '庚', '辛', '壬', '癸'];
export const branches: Branch[] = [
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

export function getYearStemBranch(date: Date): StemBranch {
  const year = date.getUTCFullYear();
  const stemIndex = (year - 4) % 10;
  const branchIndex = (year - 4) % 12;
  return { stem: stems[stemIndex], branch: branches[branchIndex] };
}
