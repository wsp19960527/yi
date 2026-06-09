/** 命理语汇，用于中文分词增强 */
const ASTRO_TERMS = [
  '紫微', '天机', '太阳', '武曲', '天同', '廉贞', '天府', '太阴', '贪狼', '巨门',
  '天相', '天梁', '七杀', '破军', '文昌', '文曲', '左辅', '右弼', '禄存', '天马',
  '擎羊', '陀罗', '火星', '铃星', '地空', '地劫', '天魁', '天钺',
  '命宫', '兄弟', '夫妻', '子女', '财帛', '疾厄', '迁移', '仆役', '官禄', '田宅', '福德', '父母',
  '杀破狼', '机月同梁', '紫府朝垣', '紫府同宫', '府相朝垣', '三奇嘉会', '日月并明',
  '四化', '化禄', '化权', '化科', '化忌', '三方', '四正', '大限', '流年',
];

const TERM_SET = new Set(ASTRO_TERMS);

export function tokenizeForRag(text: string, extraTerms: string[] = []): string[] {
  const normalized = text.replace(/\s+/g, '');
  const tokens = new Set<string>();

  for (const term of [...ASTRO_TERMS, ...extraTerms]) {
    if (normalized.includes(term)) tokens.add(term);
  }

  for (const term of TERM_SET) {
    if (normalized.includes(term)) tokens.add(term);
  }

  // 2-gram 补充，提升未登录词召回
  for (let i = 0; i < normalized.length - 1; i++) {
    const bigram = normalized.slice(i, i + 2);
    if (/[\u4e00-\u9fa5]{2}/.test(bigram)) tokens.add(bigram);
  }

  return [...tokens];
}

export function mergeQueryTerms(...groups: string[][]): string[] {
  return [...new Set(groups.flat().filter(Boolean))];
}
