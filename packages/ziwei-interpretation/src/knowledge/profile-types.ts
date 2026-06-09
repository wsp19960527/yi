/** 十二宫键名（与 normalizePalaceNameKey 一致） */
export const PALACE_KEYS = [
  '命宫',
  '兄弟',
  '夫妻',
  '子女',
  '财帛',
  '疾厄',
  '迁移',
  '仆役',
  '官禄',
  '田宅',
  '福德',
  '父母',
] as const;

export type PalaceKey = (typeof PALACE_KEYS)[number];

/** 单本书对某星的结构化提取 */
export interface BookStarProfile {
  id: string;
  book: string;
  star: string;
  sectionTitle?: string;
  /** 星性 / 特点总述 */
  nature?: string;
  traits: string[];
  /** 入各宫应用（键：兄弟、财帛…） */
  palaceApplications: Partial<Record<PalaceKey, string>>;
  passages: string[];
}

/** 单本书对某宫的结构化提取 */
export interface BookPalaceProfile {
  id: string;
  book: string;
  palace: PalaceKey;
  theme?: string;
  matters: string[];
  passages: string[];
}

/** 多书融汇后的星情 */
export interface SynthesizedStarProfile {
  star: string;
  summary: string;
  nature: string[];
  traits: string[];
  palaceApplications: Array<{
    palace: PalaceKey;
    texts: Array<{ text: string; book: string }>;
  }>;
  bookCount: number;
  sources: Array<{ book: string; sectionTitle?: string }>;
}

/** 多书融汇后的宫位介绍 */
export interface SynthesizedPalaceProfile {
  palace: PalaceKey;
  displayName: string;
  theme: string[];
  matters: string[];
  applications: Array<{ text: string; books: string[] }>;
  bookCount: number;
}
