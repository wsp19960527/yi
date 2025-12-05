import { describe, expect, it } from 'vitest'
import { computeStrength } from './flystar-weight'

describe('flystar-weight', () => {
  it('brightness and combo increase strength', () => {
    const s1 = computeStrength('lu','三方',['文昌','文曲'],['miao','miao'])
    const s2 = computeStrength('lu','三方',['文昌'],['miao'])
    expect(s1).toBeGreaterThan(s2)
  })
})
