import type { BirthInfo, StemBranch, SchoolConfig } from '../types'
import { getGanZhiFromDate } from '../utils/lunar'

export type Fortune = { start: Date; end: Date; index: number; stemBranch?: StemBranch }

export function buildDecades(birth: BirthInfo, count = 8): Fortune[] {
  const res: Fortune[] = []
  for (let i = 0; i < count; i++) {
    const start = new Date(birth.date)
    start.setFullYear(start.getFullYear() + i * 10)
    const end = new Date(start)
    end.setFullYear(end.getFullYear() + 10)
    const ganZhi = getGanZhiFromDate(start)
    res.push({ start, end, index: i, stemBranch: ganZhi.year })
  }
  return res
}

export function buildYears(decade: Fortune): Fortune[] {
  const res: Fortune[] = []
  for (let i = 0; i < 10; i++) {
    const start = new Date(decade.start)
    start.setFullYear(start.getFullYear() + i)
    const end = new Date(start)
    end.setFullYear(end.getFullYear() + 1)
    const ganZhi = getGanZhiFromDate(start)
    res.push({ start, end, index: i, stemBranch: ganZhi.year })
  }
  return res
}

export function computeStartingAge(birth: BirthInfo, config: SchoolConfig): number {
  if (config.startingAgeRule === 'fixed-10') return 10
  if (config.startingAgeRule === 'gender-follow') return 10
  return 10
}

export function buildDecadesWithConfig(birth: BirthInfo, config: SchoolConfig, count = 8): Fortune[] {
  const startAge = computeStartingAge(birth, config)
  const res: Fortune[] = []
  for (let i = 0; i < count; i++) {
    const start = new Date(birth.date)
    start.setFullYear(start.getFullYear() + startAge + i * 10)
    const end = new Date(start)
    end.setFullYear(end.getFullYear() + 10)
    const ganZhi = getGanZhiFromDate(start)
    res.push({ start, end, index: i, stemBranch: ganZhi.year })
  }
  return res
}
