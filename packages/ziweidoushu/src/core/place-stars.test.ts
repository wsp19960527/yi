import { describe, expect, it } from 'vitest'
import { computeChart } from '../index'
import { placeStars } from './place-stars'

describe('placeStars', () => {
  it('distributes stars across palaces', () => {
    const chart = computeChart({ date: new Date('2024-05-10T12:00:00Z') })
    const updated = placeStars(chart)
    const hasStars = updated.palaces.some(p => p.stars.length > 0)
    expect(hasStars).toBe(true)
  })
})
