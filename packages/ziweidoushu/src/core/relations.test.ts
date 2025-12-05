import { describe, expect, it } from 'vitest'
import { sanfangIndices, oppositeIndex, jiaGongIndices, relationOf } from './relations'

describe('relations', () => {
  it('sanfang includes +4 and +8', () => {
    expect(sanfangIndices(0).sort()).toEqual([0, 4, 8])
  })
  it('opposite is +6', () => {
    expect(oppositeIndex(1)).toBe(7)
  })
  it('jiaGong are +2 and +10', () => {
    expect(jiaGongIndices(3).sort()).toEqual([5, 13 % 12].sort())
  })
  it('relationOf detects 三方/对宫/夹宫/同宫', () => {
    expect(relationOf(0, 0)).toBe('同宫')
    expect(relationOf(0, 4)).toBe('三方')
    expect(relationOf(0, 6)).toBe('对宫')
    expect(relationOf(0, 2)).toBe('夹宫')
    expect(relationOf(0, 3)).toBe('其他')
  })
})
