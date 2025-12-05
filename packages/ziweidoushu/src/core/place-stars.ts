import { starDatabase } from './star'
import type { Chart } from '../types'
import { getBrightness } from './brightness'
import { buildDefaultPlacement } from './placement-rules'

export function placeStars(chart: Chart): Chart {
  const updated: Chart = { ...chart, palaces: chart.palaces.map(p => ({ ...p, stars: [] })) }
  const stars = starDatabase.getAllStars()
  const hasDatabase = stars.length > 0
  if (hasDatabase) {
    let i = 0
    for (const s of stars) {
      const idx = (updated.palaces.find(p => p.isMing)?.index ?? 0) + i
      const palace = updated.palaces[idx % updated.palaces.length]
      palace.stars.push(s.name)
      i++
    }
  } else {
    const placements = buildDefaultPlacement(updated)
    for (const { star, palaceIndex } of placements) {
      updated.palaces[palaceIndex].stars.push(star)
    }
  }
  for (const p of updated.palaces) {
    for (const name of p.stars) {
      const b = getBrightness(name, p.name)
      if (b) {
        if (!('brightness' in (p as any))) (p as any).brightness = {}
          ; (p as any).brightness[name] = b
      }
    }
  }
  return updated
}
