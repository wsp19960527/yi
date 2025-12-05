import type { Chart } from '../types'
import { sanfangIndices, oppositeIndex, jiaGongIndices } from './relations'
import { MAIN_STARS, AUSPICIOUS_STARS, MALEFIC_STARS, AUX_STARS } from './config/placement-dict'

type Placement = { star: string; palaceIndex: number }

export function buildDefaultPlacement(chart: Chart): Placement[] {
  const ming = chart.palaces.find(p => p.isMing)
  const start = ming?.index ?? 0
  const tris = sanfangIndices(start)
  const placements: Placement[] = []
  let i = 0
  for (const name of MAIN_STARS) {
    const triIdx = tris[i % tris.length]
    placements.push({ star: name, palaceIndex: triIdx })
    i++
  }
  i = 0
  for (const name of AUSPICIOUS_STARS) {
    const triIdx = tris[i % tris.length]
    placements.push({ star: name, palaceIndex: triIdx })
    i++
  }
  const opp = oppositeIndex(start)
  const jg = jiaGongIndices(start)
  for (let k = 0; k < MALEFIC_STARS.length; k++) {
    const name = MALEFIC_STARS[k]
    const target = k % 2 === 0 ? opp : jg[k % jg.length]
    placements.push({ star: name, palaceIndex: target })
  }
  i = 0
  for (const name of AUX_STARS) {
    const triIdx = tris[i % tris.length]
    placements.push({ star: name, palaceIndex: triIdx })
    i++
  }
  return placements
}
