export * from './Star';
/** 阴阳 */
export type YingYang = '阳' | '阴';
/** 五行 */
export type FiveElement = '金' | '水' | '木' | '土' | '火';

/** 天干 */
export type Stem = '甲' | '乙' | '丙' | '丁' | '戊' | '己' | '庚' | '辛' | '壬' | '癸';
/** 地支 */
export type Branch = '子' | '丑' | '寅' | '卯' | '辰' | '巳' | '午' | '未' | '申' | '酉' | '戌' | '亥';
/** 干支对 */
export type StemBranch = { stem: Stem; branch: Branch };

/** 出生信息 */
export type BirthInfo = {
  date: Date; // 统一以包含时区的 Date 对象传入
  timezone?: string; // 可选时区标识，默认使用系统时区
  calendar?: 'solar' | 'lunar'; // 输入历法标识，默认 solar
};

/** 宫位 */
export type Palace = {
  index: number;
  name: string;
  branch: Branch;
  stars: string[];
  isMing?: boolean;
  isShen?: boolean;
};

/** 命盘 */
export type Chart = {
  stemBranchYear: StemBranch;
  stemBranchMonth: StemBranch;
  stemBranchDay: StemBranch;
  stemBranchHour: StemBranch;
  palaces: Palace[];
};

/** 亮度 */
export type Brightness = 'miao' | 'wang' | 'li' | 'xian' | 'ji';

/** 学派配置 */
export type SchoolConfig = {
  startingAgeRule: 'fixed-10' | 'gender-follow' | 'month-based';
  followDirection: 'forward' | 'backward';
};
