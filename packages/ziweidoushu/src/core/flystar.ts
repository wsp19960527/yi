import type { Chart } from '../types'
import type { TransformSet } from './transform'
import { sanfangIndices, oppositeIndex, jiaGongIndices, relationOf } from './relations'
import { getBrightness } from './brightness'
import { computeStrength } from './flystar-weight'

export type FlyStarPath = { from: number; to: number; kind: 'lu'|'quan'|'ke'|'ji'; strength: number }

function baseStrength(kind: 'lu'|'quan'|'ke'|'ji') {
  if (kind === 'lu') return 1
  if (kind === 'ji') return 0.9
  if (kind === 'quan') return 0.85
  return 0.8
}

function relationWeight(rel: '同宫'|'三方'|'对宫'|'夹宫'|'其他') {
  if (rel === '三方') return 1
  if (rel === '对宫') return 0.85
  if (rel === '夹宫') return 0.7
  if (rel === '同宫') return 0.9
  return 0.6
}

export function computeFlyStarPaths(chart: Chart, transforms: TransformSet): FlyStarPath[] {
  const res: FlyStarPath[] = []
  const palaces = chart.palaces
  const kinds: Array<'lu'|'quan'|'ke'|'ji'> = ['lu','quan','ke','ji']
  for (const kind of kinds) {
    const starNames = transforms[kind]
    for (const name of starNames) {
      const fromIdx = palaces.find(p => p.stars.includes(name))?.index
      if (typeof fromIdx !== 'number') continue
      const targets = [...sanfangIndices(fromIdx), oppositeIndex(fromIdx), ...jiaGongIndices(fromIdx)]
      for (const to of targets) {
        if (to === fromIdx) continue
        const rel = relationOf(fromIdx, to)
        const targetPalace = palaces[to]
        const brightnessList = targetPalace.stars.map(n => getBrightness(n, targetPalace.name))
        const strength = computeStrength(kind, rel, targetPalace.stars, brightnessList)
        res.push({ from: fromIdx, to, kind, strength })
      }
    }
  }
  return res
}
