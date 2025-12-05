import { describe, expect, it } from 'vitest'
import { computeChart } from '../index'
import { buildDefaultPlacement } from './placement-rules'

describe('placement-dict', () => {
  it('places auspicious and malefic stars', () => {
    const chart = computeChart({ date: new Date('2024-05-10T12:00:00Z') })
    const placements = buildDefaultPlacement(chart)
    const names = placements.map(p => p.star)
    expect(names).toContain('左辅')
    expect(names).toContain('擎羊')
  })
})
