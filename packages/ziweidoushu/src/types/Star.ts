
/** 星曜性质详细描述 */
export interface StarProperties {
  /** 五行属性 */
  wuxing: string;
  /** 阴阳属性 */
  yinyang: '阴' | '阳' | '中性';
  /** 化气性质 */
  huaqi: string;
  /** 主事功能 */
  function: string;
  /** 代表人物 */
  representative: string;
  /** 对应事物 */
  corresponding: string;
  /** 优点特质 */
  advantages: string[];
  /** 缺点特质 */
  disadvantages: string[];
  /** 性格特征 */
  personality: string[];
  /** 职业倾向 */
  career: string[];
  /** 健康影响 */
  health: string[];
  /** 人际关系 */
  relationships: string[];
  /** 财富特征 */
  wealth: string[];
  /** 庙旺利陷详细描述 */
  brightnessDetails: {
    miao?: string;
    wang?: string;
    li?: string;
    xian?: string;
  };
  /** 四化影响 */
  mutagenEffects: {
    lu?: string;
    quan?: string;
    ke?: string;
    ji?: string;
  };
  /** 组合效应 */
  combinations: {
    star: string;
    effect: string;
  }[];
  /** 流派差异 */
  schoolDifferences: {
    school: string;
    description: string;
  }[];
}

/** 星曜 */
export interface Star {
  /** 星名 */
  name: string;
  /** 星耀类型（主星 | 吉星 | 煞星 | 杂耀 | 桃花星 | 解神 | 禄存 | 天马） */
  type: StarType;
  /** 作用范围（本命盘 | 大限盘 | 流年盘） */
  scope: Scope;
  /** 星耀亮度，若没有亮度数据则此字段为`空字符串`或者 `undefined` */
  brightness?: Brightness;
  /** 四化，若未产生四化则此字段为 `undefined` */
  mutagen?: Mutagen;
  /** 详细性质描述 */
  properties?: StarProperties;
};

/** 星耀类型：星耀类型（主星 | 吉星 | 煞星 | 杂耀 | 桃花星 | 解神 | 禄存 | 天马）  */
export type StarType = 'zhuxing' | 'jixing' | 'shaxing' | 'zayao' | 'taohua' | 'jieshen' | 'lucun' | 'tianma';

/** 作用范围：本命盘 | 大限盘 | 流年盘 | 流月盘 | 流日盘 | 流时盘 */

export type Scope = 'origin' | 'daxian' | 'liuYear' | 'liuMonth' | 'liuDay' | 'liuHour';
/** 星耀亮度: 庙旺利陷 */
export type Brightness = 'miao' | 'wang' | 'li' | 'xian' | 'ji';

/** 四化：四化（禄、权、科、忌） */
export type Mutagen = 'lu' | 'quan' | 'ke' | 'ji';
