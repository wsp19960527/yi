import { describe, expect, it } from 'vitest'
import { computeChart, placeStars } from '../index'
import { computeFlyStarPaths } from './flystar'
import { mapYearStemTransformations } from './transform'

describe('flystar', () => {
  it('computes basic paths', () => {
    const chart = computeChart({ date: new Date('2024-05-10T12:00:00Z') })
    const chartWithStars = placeStars(chart)
    const t = mapYearStemTransformations('甲')
    const paths = computeFlyStarPaths(chartWithStars, t)
    expect(paths.length).toBeGreaterThanOrEqual(4)
    const kinds = Array.from(new Set(paths.map(p => p.kind))).sort()
    expect(kinds).toEqual(['ji', 'ke', 'lu', 'quan'].sort())
  })
})
