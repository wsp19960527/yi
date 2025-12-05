import type { Brightness } from '../types'
import { comboBonus } from './config/combos'

function brightnessFactor(b: Brightness | undefined): number {
  if (!b) return 1
  if (b === 'miao') return 1.15
  if (b === 'wang') return 1.05
  if (b === 'li') return 0.9
  if (b === 'xian') return 0.8
  if (b === 'ji') return 0.75
  return 1
}

export function computeStrength(
  kind: 'lu'|'quan'|'ke'|'ji',
  relation: '同宫'|'三方'|'对宫'|'夹宫'|'其他',
  palaceStars: string[],
  brightnessList: Array<Brightness | undefined>
): number {
  const base = kind === 'lu' ? 1 : kind === 'ji' ? 0.9 : kind === 'quan' ? 0.85 : 0.8
  const rel = relation === '三方' ? 1 : relation === '对宫' ? 0.85 : relation === '夹宫' ? 0.7 : relation === '同宫' ? 0.9 : 0.6
  let bavg = brightnessList.length ? brightnessList.map(brightnessFactor).reduce((a,b)=>a+b,0) / brightnessList.length : 1
  if (bavg < 0.75) bavg = 0.75
  if (bavg > 1.2) bavg = 1.2
  let combo = comboBonus(palaceStars)
  if (combo > 0.25) combo = 0.25
  return parseFloat((base * rel * bavg + combo).toFixed(2))
}
