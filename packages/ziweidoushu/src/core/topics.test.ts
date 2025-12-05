import { describe, expect, it } from 'vitest'
import { computeChart } from '../index'
import { placeStars } from './place-stars'
import { analyzeTopic } from './topics'

describe('topics', () => {
  it('analyzes marriage topic', () => {
    const chart = computeChart({ date: new Date('2024-05-10T12:00:00Z') })
    const chartWithStars = placeStars(chart)
    const res = analyzeTopic(chartWithStars, 'marriage')
    expect(res.summary.length).toBeGreaterThan(0)
    expect(Array.isArray(res.details)).toBe(true)
  })
})
