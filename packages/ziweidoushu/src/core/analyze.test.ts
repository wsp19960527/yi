import { describe, expect, it } from 'vitest'
import { computeChart } from '../index'
import { analyze } from './analyze'

describe('analyze', () => {
  it('returns summary and details', () => {
    const chart = computeChart({ date: new Date('2024-05-10T12:00:00Z') })
    const res = analyze(chart)
    expect(res.summary.length).toBeGreaterThan(0)
    expect(Array.isArray(res.details)).toBe(true)
  })
})
