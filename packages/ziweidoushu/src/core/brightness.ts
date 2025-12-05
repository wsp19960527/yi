import type { Brightness } from '../types'
import { BRIGHTNESS_MATRIX } from './config/brightness-matrix'

export function getBrightness(starName: string, palaceName: string): Brightness | undefined {
  return BRIGHTNESS_MATRIX[starName]?.[palaceName]
}
