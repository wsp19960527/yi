import { describe, expect, it } from 'vitest'
import { computeChart } from '../index'
import { buildDefaultPlacement } from './placement-rules'

describe('placement-rules', () => {
  it('fills trisector palaces first', () => {
    const chart = computeChart({ date: new Date('2024-05-10T12:00:00Z') })
    const placements = buildDefaultPlacement(chart)
    const mingIndex = chart.palaces.find(p => p.isMing)?.index ?? 0
    const tris = [mingIndex, (mingIndex + 4) % 12, (mingIndex + 8) % 12]
    const counts = tris.map(i => placements.filter(p => p.palaceIndex === i).length)
    expect(Math.min(...counts)).toBeGreaterThan(0)
  })
})
