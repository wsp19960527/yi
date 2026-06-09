/** 解盘星情语料覆盖的星曜（十四主星 + 六吉六煞 + 禄存天马） */
export const INTERPRETATION_STARS = [
  '紫微', '天机', '太阳', '武曲', '天同', '廉贞', '天府', '太阴', '贪狼', '巨门',
  '天相', '天梁', '七杀', '破军',
  '文昌', '文曲', '左辅', '右弼', '天魁', '天钺',
  '擎羊', '陀罗', '火星', '铃星', '地空', '地劫', '禄存', '天马',
] as const;

export type InterpretationStar = (typeof INTERPRETATION_STARS)[number];

const STAR_SET = new Set<string>(INTERPRETATION_STARS);

export function isCatalogStar(name: string): name is InterpretationStar {
  return STAR_SET.has(name);
}

/** 稳定排序：按语料星表顺序 */
export function sortCatalogStars(stars: Iterable<string>): InterpretationStar[] {
  const order = new Map(INTERPRETATION_STARS.map((s, i) => [s, i]));
  return [...new Set(stars)]
    .filter(isCatalogStar)
    .sort((a, b) => (order.get(a) ?? 0) - (order.get(b) ?? 0));
}
