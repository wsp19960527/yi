/**
 * 主星/辅星亮度（按宫位索引，寅=0 … 丑=11）
 * 数据来源对齐 iztro STARS_INFO.brightness
 */
import type { Brightness } from '../../types'
import { fixIndex } from '../../utils'

type RawBrightness = 'miao' | 'wang' | 'li' | 'xian' | 'de' | 'bu' | 'ping' | ''

const RAW: Record<string, RawBrightness[]> = {
  紫微: ['wang', 'wang', 'de', 'wang', 'miao', 'miao', 'wang', 'wang', 'de', 'wang', 'ping', 'miao'],
  天机: ['de', 'wang', 'li', 'ping', 'miao', 'xian', 'de', 'wang', 'li', 'ping', 'miao', 'xian'],
  太阳: ['wang', 'miao', 'wang', 'wang', 'wang', 'de', 'de', 'xian', 'bu', 'xian', 'xian', 'bu'],
  武曲: ['de', 'li', 'miao', 'ping', 'wang', 'miao', 'de', 'li', 'miao', 'ping', 'wang', 'miao'],
  天同: ['li', 'ping', 'ping', 'miao', 'xian', 'bu', 'wang', 'ping', 'ping', 'miao', 'wang', 'bu'],
  廉贞: ['miao', 'ping', 'li', 'xian', 'ping', 'li', 'miao', 'ping', 'li', 'xian', 'ping', 'li'],
  天府: ['miao', 'de', 'miao', 'de', 'wang', 'miao', 'de', 'wang', 'miao', 'de', 'miao', 'miao'],
  太阴: ['wang', 'xian', 'xian', 'xian', 'bu', 'bu', 'li', 'bu', 'wang', 'miao', 'miao', 'miao'],
  贪狼: ['ping', 'li', 'miao', 'xian', 'wang', 'miao', 'ping', 'li', 'miao', 'xian', 'wang', 'miao'],
  巨门: ['miao', 'miao', 'xian', 'wang', 'wang', 'bu', 'miao', 'miao', 'xian', 'wang', 'wang', 'bu'],
  天相: ['miao', 'xian', 'de', 'de', 'miao', 'de', 'miao', 'xian', 'de', 'de', 'miao', 'miao'],
  天梁: ['miao', 'miao', 'miao', 'xian', 'miao', 'wang', 'xian', 'de', 'miao', 'xian', 'miao', 'wang'],
  七杀: ['miao', 'wang', 'miao', 'ping', 'wang', 'miao', 'miao', 'miao', 'miao', 'ping', 'wang', 'miao'],
  破军: ['de', 'xian', 'wang', 'ping', 'miao', 'wang', 'de', 'xian', 'wang', 'ping', 'miao', 'wang'],
  左辅: ['xian', 'li', 'de', 'miao', 'xian', 'li', 'de', 'miao', 'xian', 'li', 'de', 'miao'],
  右弼: ['ping', 'wang', 'de', 'miao', 'xian', 'wang', 'de', 'miao', 'xian', 'wang', 'de', 'miao'],
  文昌: ['xian', 'li', 'de', 'miao', 'xian', 'li', 'de', 'miao', 'xian', 'li', 'de', 'miao'],
  文曲: ['ping', 'wang', 'de', 'miao', 'xian', 'wang', 'de', 'miao', 'xian', 'wang', 'de', 'miao'],
  火星: ['miao', 'li', 'xian', 'de', 'miao', 'li', 'xian', 'de', 'miao', 'li', 'xian', 'de'],
  铃星: ['miao', 'li', 'xian', 'de', 'miao', 'li', 'xian', 'de', 'miao', 'li', 'xian', 'de'],
  擎羊: ['', 'xian', 'miao', '', 'xian', 'miao', '', 'xian', 'miao', '', 'xian', 'miao'],
  陀罗: ['xian', '', 'miao', 'xian', '', 'miao', 'xian', '', 'miao', 'xian', '', 'miao']
}

const RAW_LABEL: Record<RawBrightness, string | undefined> = {
  miao: '庙',
  wang: '旺',
  li: '利',
  xian: '陷',
  de: '得',
  bu: '不',
  ping: '平',
  '': undefined
}

const RAW_TO_BRIGHTNESS: Record<Exclude<RawBrightness, ''>, Brightness> = {
  miao: 'miao',
  wang: 'wang',
  li: 'li',
  xian: 'xian',
  de: 'wang',
  bu: 'xian',
  ping: 'ji'
}

export function getBrightnessByPalaceIndex(
  starName: string,
  palaceIndex: number
): Brightness | undefined {
  const row = RAW[starName]
  if (!row) return undefined
  const raw = row[fixIndex(palaceIndex, 12)]
  if (!raw) return undefined
  return RAW_TO_BRIGHTNESS[raw]
}

/** 显示用亮度文字（含「得」「平」「不」） */
export function getBrightnessLabel(
  starName: string,
  palaceIndex: number
): string | undefined {
  const row = RAW[starName]
  if (!row) return undefined
  const raw = row[fixIndex(palaceIndex, 12)]
  return RAW_LABEL[raw]
}

export { RAW_LABEL as BRIGHTNESS_RAW_LABELS }
