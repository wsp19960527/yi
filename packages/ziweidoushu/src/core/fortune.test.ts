import { describe, expect, it } from 'vitest'
import { buildDecades, buildYears, buildDecadesWithConfig } from './fortune'
import type { SchoolConfig } from '../types'

describe('fortune', () => {
  it('builds decades', () => {
    const birth = { date: new Date('1990-01-01T00:00:00Z') }
    const decades = buildDecades(birth)
    expect(decades.length).toBeGreaterThan(0)
  })
  it('builds years for a decade', () => {
    const birth = { date: new Date('1990-01-01T00:00:00Z') }
    const decade = buildDecades(birth)[0]
    const years = buildYears(decade)
    expect(years.length).toBe(10)
  })
  it('builds decades with config starting age differences', () => {
    const birth = { date: new Date('1990-01-01T00:00:00Z') }
    const cfg: SchoolConfig = { startingAgeRule: 'month-based', followDirection: 'forward' }
    const decades = buildDecadesWithConfig(birth, cfg)
    expect(decades[0].start.getFullYear()).toBeGreaterThan(1990)
  })
})
