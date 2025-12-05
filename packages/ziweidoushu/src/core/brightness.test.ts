import { describe, expect, it } from 'vitest'
import { getBrightness } from './brightness'

describe('brightness', () => {
  it('returns miao for 紫微 at 命宫', () => {
    expect(getBrightness('紫微','命宫')).toBe('miao')
  })
})
