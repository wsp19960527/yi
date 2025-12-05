import type { Stem } from '../types'

export type TransformSet = { lu: string[]; quan: string[]; ke: string[]; ji: string[] }

const stemTransformMap: Record<Stem, TransformSet> = {
  甲: { lu: ['廉贞'], quan: ['破军'], ke: ['武曲'], ji: ['太阳'] },
  乙: { lu: ['天机'], quan: ['天梁'], ke: ['紫微'], ji: ['太阴'] },
  丙: { lu: ['天同'], quan: ['天机'], ke: ['文昌'], ji: ['廉贞'] },
  丁: { lu: ['太阴'], quan: ['天同'], ke: ['天机'], ji: ['巨门'] },
  戊: { lu: ['贪狼'], quan: ['太阴'], ke: ['右弼'], ji: ['天机'] },
  己: { lu: ['武曲'], quan: ['贪狼'], ke: ['天梁'], ji: ['文曲'] },
  庚: { lu: ['太阳'], quan: ['武曲'], ke: ['太阴'], ji: ['天同'] },
  辛: { lu: ['巨门'], quan: ['太阳'], ke: ['文曲'], ji: ['文昌'] },
  壬: { lu: ['天梁'], quan: ['紫微'], ke: ['左辅'], ji: ['武曲'] },
  癸: { lu: ['破军'], quan: ['巨门'], ke: ['太阴'], ji: ['贪狼'] },
}

export function mapYearStemTransformations(stem: Stem): TransformSet {
  return stemTransformMap[stem]
}

export const mapMonthStemTransformations = mapYearStemTransformations
export const mapDayStemTransformations = mapYearStemTransformations
export const mapHourStemTransformations = mapYearStemTransformations

export function mergeTransformSets(...sets: TransformSet[]): TransformSet {
  const uniq = (a: string[]) => Array.from(new Set(a))
  return {
    lu: uniq(sets.flatMap(s => s.lu)),
    quan: uniq(sets.flatMap(s => s.quan)),
    ke: uniq(sets.flatMap(s => s.ke)),
    ji: uniq(sets.flatMap(s => s.ji)),
  }
}
