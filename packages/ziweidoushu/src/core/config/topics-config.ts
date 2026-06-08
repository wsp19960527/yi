import type { Brightness } from '../../types'

export type Topic = 'marriage' | 'career' | 'health'

export type PhraseRule = {
  text: string
  when?: {
    anyCombo?: string[][]
    requireTransformJi?: string[]
    minGoodBrightness?: number
    maxWarnBrightness?: number
    focusBrightness?: Record<string, Brightness>
  }
}

export const TOPIC_PHRASES: Record<Topic, PhraseRule[]> = {
  marriage: [
    { text: '昌曲同宫，婚姻沟通顺畅', when: { anyCombo: [['文昌', '文曲']] } },
    { text: '左右同宫，伴侣助力强', when: { anyCombo: [['左辅', '右弼']] } },
    { text: '杀破狼在三方，感情波折需务实', when: { anyCombo: [['七杀', '破军', '贪狼']] } },
    { text: '四化忌涉及巨门，口舌是非需防', when: { requireTransformJi: ['巨门'] } },
  ],
  career: [
    { text: '紫府同宫，官路稳定晋升', when: { anyCombo: [['紫微', '天府']] } },
    { text: '昌曲会权禄，科名与职权并进', when: { anyCombo: [['文昌', '文曲']] } },
    { text: '四化忌涉及廉贞，制度冲突需谨慎', when: { requireTransformJi: ['廉贞'] } },
  ],
  health: [
    { text: '铃火在三方，注意急性炎症与血光', when: { anyCombo: [['铃星', '火星']] } },
    { text: '四化忌涉及太阳，心血消耗需关注', when: { requireTransformJi: ['太阳'] } },
  ],
}

