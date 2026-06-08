/**
 * 紫微斗数类型定义
 */

// 基础类型
/** 阴阳 */
export type YinYang = '阳' | '阴';

/** 五行 */
export type WuXing = '金' | '水' | '木' | '土' | '火';

/** 天干 */
export type Stem = '甲' | '乙' | '丙' | '丁' | '戊' | '己' | '庚' | '辛' | '壬' | '癸';

/** 地支 */
export type Branch = '子' | '丑' | '寅' | '卯' | '辰' | '巳' | '午' | '未' | '申' | '酉' | '戌' | '亥';

/** 干支对 */
export interface StemBranch {
  stem: Stem;
  branch: Branch;
}

/** 性别 */
export type Gender = '男' | '女';

/** 亮度 */
export type Brightness = 'miao' | 'wang' | 'li' | 'xian' | 'ji';

/** 四化 */
export type Mutagen = 'lu' | 'quan' | 'ke' | 'ji';

/** 星曜类型 */
export type StarType = 'major' | 'minor' | 'adjective' | 'lucun' | 'tianma';

/** 星曜范围 */
export type StarScope = 'origin' | 'decadal' | 'yearly' | 'monthly' | 'daily' | 'hourly';

/**
 * 星曜定义
 */
export interface Star {
  /** 星名 */
  name: string;
  /** 星曜类型 */
  type: StarType;
  /** 作用范围 */
  scope: StarScope;
  /** 亮度（庙旺利陷） */
  brightness?: Brightness;
  /** 四化 */
  mutagen?: Mutagen;
}

/**
 * 大限定义
 */
export interface Decadal {
  /** 年龄段 [起始, 结束] */
  range: [number, number];
  /** 天干 */
  stem: Stem;
  /** 地支 */
  branch: Branch;
}

/**
 * 宫位定义
 */
export interface Palace {
  /** 宫位索引（从寅宫开始，寅=0） */
  index: number;
  /** 宫位名称 */
  name: string;
  /** 宫位天干 */
  stem: Stem;
  /** 宫位地支 */
  branch: Branch;
  /** 主星 */
  majorStars: Star[];
  /** 辅星 */
  minorStars: Star[];
  /** 杂曜 */
  adjectiveStars: Star[];
  /** 长生十二神 */
  changsheng12: string;
  /** 博士十二神 */
  boshi12: string;
  /** 大限信息 */
  decadal?: Decadal;
  /** 小限年龄 */
  ages: number[];
  /** 是否命宫 */
  isSoulPalace?: boolean;
  /** 是否身宫 */
  isBodyPalace?: boolean;
}

/**
 * 农历日期信息
 */
export interface LunarDate {
  /** 农历年 */
  year: number;
  /** 农历月 */
  month: number;
  /** 农历日 */
  day: number;
  /** 是否闰月 */
  isLeap: boolean;
}

/**
 * 出生信息
 */
export interface BirthInfo {
  /** 出生日期 */
  date: Date;
  /** 性别 */
  gender: Gender;
  /** 时区（可选，默认系统时区） */
  timezone?: number;
  /** 是否使用真太阳时（可选） */
  useTrueSolarTime?: boolean;
  /** 经度（用于真太阳时计算） */
  longitude?: number;
}

/**
 * 完整命盘
 */
export interface Chart {
  /** 性别 */
  gender: Gender;
  /** 阳历日期 */
  solarDate: string;
  /** 农历日期 */
  lunarDate: LunarDate;
  /** 年干支 */
  yearStemBranch: StemBranch;
  /** 月干支 */
  monthStemBranch: StemBranch;
  /** 日干支 */
  dayStemBranch: StemBranch;
  /** 时干支 */
  hourStemBranch: StemBranch;
  /** 命主 */
  soul: string;
  /** 身主 */
  body: string;
  /** 五行局 */
  fiveElementsClass: number;
  /** 五行局名称 */
  fiveElementsName: string;
  /** 命宫索引 */
  soulIndex: number;
  /** 身宫索引 */
  bodyIndex: number;
  /** 十二宫位 */
  palaces: Palace[];
  /** 生肖 */
  zodiac: string;
  /** 星座 */
  sign: string;
}

/**
 * 运限信息
 */
export interface Horoscope {
  /** 大限 */
  decadal: {
    index: number;
    stem: Stem;
    branch: Branch;
    range: [number, number];
  };
  /** 小限 */
  age: {
    index: number;
    age: number;
  };
  /** 流年 */
  yearly: {
    index: number;
    stem: Stem;
    branch: Branch;
  };
  /** 流月 */
  monthly?: {
    index: number;
    stem: Stem;
    branch: Branch;
  };
  /** 流日 */
  daily?: {
    index: number;
    stem: Stem;
    branch: Branch;
  };
}

/**
 * 排盘选项
 */
export interface ChartOptions {
  /** 是否调整闰月（默认true） */
  fixLeap?: boolean;
  /** 年分界点（默认立春） */
  yearDivide?: 'lichun' | 'zhongqi';
  /** 流派（默认三合） */
  school?: 'sanhe' | 'zhongzhou' | 'feixing';
}

/**
 * 学派配置
 */
export interface SchoolConfig {
  /** 起运规则 */
  startingAgeRule: 'fixed-10' | 'gender-follow' | 'month-based';
  /** 大限方向 */
  followDirection: 'forward' | 'backward';
}
