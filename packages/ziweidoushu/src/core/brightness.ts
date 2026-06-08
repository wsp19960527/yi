import type { Brightness } from '../types'
import { BRIGHTNESS_MATRIX, BRIGHTNESS_OVERRIDES } from './config/brightness-matrix'

export function getBrightness(starName: string, palaceName: string, school?: string): Brightness | undefined {
  if (school) {
    const ov = BRIGHTNESS_OVERRIDES[school]?.[starName]?.[palaceName]
    if (ov) return ov
  }
  return BRIGHTNESS_MATRIX[starName]?.[palaceName]
}
