import { describe, expect, it } from 'vitest'
import { mapYearStemTransformations } from './transform'

describe('transform', () => {
  it('maps stem 甲', () => {
    const t = mapYearStemTransformations('甲')
    expect(t.lu).toContain('廉贞')
    expect(t.quan).toContain('破军')
    expect(t.ke).toContain('武曲')
    expect(t.ji).toContain('太阳')
  })
  it('maps stem 庚', () => {
    const t = mapYearStemTransformations('庚')
    expect(t.lu).toContain('太阳')
    expect(t.quan).toContain('武曲')
    expect(t.ke).toContain('太阴')
    expect(t.ji).toContain('天同')
  })
})
