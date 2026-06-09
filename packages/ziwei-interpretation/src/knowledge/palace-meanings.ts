export interface PalaceMeaning {
  name: string;
  theme: string;
  matters: string[];
  keywords: string[];
}

export const PALACE_MEANINGS: PalaceMeaning[] = [
  {
    name: '命宫',
    theme: '先天性格、人生基调与整体运势',
    matters: ['性格', '外貌气质', '人生方向', '整体福份'],
    keywords: ['自我', '命运'],
  },
  {
    name: '兄弟',
    theme: '手足、同事、平辈关系',
    matters: ['兄弟姐妹', '合作伙伴', '现金流'],
    keywords: ['同辈', '助力'],
  },
  {
    name: '夫妻',
    theme: '婚姻、伴侣与亲密关系',
    matters: ['配偶', '恋爱', '合作契约'],
    keywords: ['感情', '婚姻'],
  },
  {
    name: '子女',
    theme: '子女、学生、下属与创造力',
    matters: ['子女', '部属', '投资产出'],
    keywords: ['后代', '表达'],
  },
  {
    name: '财帛',
    theme: '金钱来源、理财方式与物质资源',
    matters: ['收入', '理财', '赚钱能力'],
    keywords: ['财富', '价值观'],
  },
  {
    name: '疾厄',
    theme: '健康、体质与潜在隐患',
    matters: ['疾病', '意外', '身心状态'],
    keywords: ['健康', '灾厄'],
  },
  {
    name: '迁移',
    theme: '外出、社交形象与外界机遇',
    matters: ['旅行', '外地发展', '公众印象'],
    keywords: ['外出', '贵人'],
  },
  {
    name: '仆役',
    theme: '朋友、下属、客户与服务关系',
    matters: ['朋友', '员工', '客户'],
    keywords: ['人脉', '服务'],
  },
  {
    name: '官禄',
    theme: '事业、工作与社会地位',
    matters: ['职业', '成就', '名声'],
    keywords: ['事业', '工作'],
  },
  {
    name: '田宅',
    theme: '不动产、家庭环境与积累',
    matters: ['房产', '家庭', '库存'],
    keywords: ['不动产', '根基'],
  },
  {
    name: '福德',
    theme: '精神生活、嗜好与内在享受',
    matters: ['兴趣', '心理健康', '福报'],
    keywords: ['精神', '享受'],
  },
  {
    name: '父母',
    theme: '长辈、文书、名誉与上级关系',
    matters: ['父母', '上司', '考试证照'],
    keywords: ['长辈', '文书'],
  },
];

/** 命盘宫位名（如「兄弟宫」）→ 宫义库键名（如「兄弟」） */
export function normalizePalaceNameKey(palaceName: string): string {
  if (palaceName === '命宫') return '命宫';
  return palaceName.replace(/宫$/, '');
}

export function getPalaceMeaning(palaceName: string): PalaceMeaning | undefined {
  const key = normalizePalaceNameKey(palaceName);
  return PALACE_MEANINGS.find((p) => p.name === key);
}
