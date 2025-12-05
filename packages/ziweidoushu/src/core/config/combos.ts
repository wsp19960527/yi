export const COMBO_GROUPS: Array<{ stars: string[]; bonus: number; name: string }> = [
  { stars: ['文昌', '文曲'], bonus: 0.1, name: '昌曲' },
  { stars: ['左辅', '右弼'], bonus: 0.1, name: '左右' },
  { stars: ['紫微', '天府'], bonus: 0.1, name: '紫府' },
  { stars: ['七杀', '破军', '贪狼'], bonus: 0.15, name: '杀破狼' },
]

export function comboBonus(palaceStars: string[]): number {
  let bonus = 0
  for (const combo of COMBO_GROUPS) {
    if (combo.stars.every(s => palaceStars.includes(s))) {
      bonus += combo.bonus
    }
  }
  return bonus
}
