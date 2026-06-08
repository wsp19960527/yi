import type { Brightness } from '../../types'

export const BRIGHTNESS_MATRIX: Record<string, Record<string, Brightness>> = {
  紫微: { 命宫: 'miao', 官禄宫: 'wang', 福德宫: 'wang' },
  天机: { 命宫: 'wang', 迁移宫: 'wang', 兄弟宫: 'li' },
  太阳: { 官禄宫: 'miao', 迁移宫: 'wang', 夫妻宫: 'li' },
  武曲: { 财帛宫: 'miao', 官禄宫: 'wang', 田宅宫: 'li' },
  天同: { 福德宫: 'miao', 子女宫: 'wang' },
  廉贞: { 官禄宫: 'wang', 迁移宫: 'li', 夫妻宫: 'ji' },
  天府: { 田宅宫: 'miao', 福德宫: 'wang' },
  太阴: { 田宅宫: 'miao', 夫妻宫: 'wang', 子女宫: 'wang' },
  贪狼: { 迁移宫: 'wang', 仆役宫: 'wang' },
  巨门: { 夫妻宫: 'li', 迁移宫: 'li', 官禄宫: 'ji' },
  天相: { 官禄宫: 'miao', 仆役宫: 'wang' },
  天梁: { 福德宫: 'miao', 父母宫: 'wang' },
  七杀: { 迁移宫: 'li', 官禄宫: 'li' },
  破军: { 迁移宫: 'xian', 财帛宫: 'li', 田宅宫: 'ji' },
  左辅: { 命宫: 'wang', 官禄宫: 'wang', 福德宫: 'miao' },
  右弼: { 命宫: 'wang', 田宅宫: 'wang', 福德宫: 'miao' },
  天魁: { 命宫: 'miao', 官禄宫: 'wang' },
  天钺: { 福德宫: 'miao', 夫妻宫: 'wang' },
  文昌: { 命宫: 'wang', 官禄宫: 'miao' },
  文曲: { 夫妻宫: 'miao', 田宅宫: 'wang' },
  擎羊: { 官禄宫: 'xian', 夫妻宫: 'xian' },
  陀罗: { 财帛宫: 'xian', 田宅宫: 'xian' },
  火星: { 迁移宫: 'xian', 疾厄宫: 'xian' },
  铃星: { 疾厄宫: 'xian', 夫妻宫: 'li' },
  地劫: { 财帛宫: 'li', 迁移宫: 'li' },
  地空: { 财帛宫: 'li', 福德宫: 'li' },
}

export const BRIGHTNESS_OVERRIDES: Record<string, Record<string, Record<string, Brightness>>> = {
  三合派: {
    太阳: { 福德宫: 'wang' },
    天同: { 官禄宫: 'li' },
  },
  飞星派: {
    巨门: { 官禄宫: 'li' },
    太阴: { 夫妻宫: 'li' },
  },
}
