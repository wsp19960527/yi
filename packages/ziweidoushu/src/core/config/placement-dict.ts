export const MAIN_STARS = ['紫微', '天机', '太阳', '武曲', '天同', '廉贞', '天府', '太阴', '贪狼', '巨门', '天相', '天梁', '七杀', '破军']
export const AUSPICIOUS_STARS = ['左辅', '右弼', '天魁', '天钺', '文昌', '文曲']
export const MALEFIC_STARS = ['擎羊', '陀罗', '火星', '铃星', '地劫', '地空']
export const AUX_STARS = ['天马', '红鸾', '天喜']

export const PLACEMENT_CONFIG = {
  main: { strategy: 'sanfang' },
  auspicious: { strategy: 'sanfang' },
  malefic: { strategy: ['opposite', 'jia'] },
  aux: { strategy: 'sanfang' },
}

export const FIXED_PAIRS: Array<{ stars: [string, string] }> = [
  { stars: ['文昌', '文曲'] },
  { stars: ['左辅', '右弼'] },
]
