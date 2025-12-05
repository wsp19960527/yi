import type { Chart } from '../types'
import { sanfangIndices } from './relations'

export type Topic = 'marriage' | 'career' | 'health'

const TOPIC_PALACE: Record<Topic, string> = {
  marriage: '夫妻宫',
  career: '官禄宫',
  health: '疾厄宫',
}

export function analyzeTopic(chart: Chart, topic: Topic) {
  const palaceName = TOPIC_PALACE[topic]
  const focus = chart.palaces.find(p => p.name === palaceName)
  if (!focus) return { summary: '暂无结论', details: [] }
  const tris = sanfangIndices(focus.index)
  let good = 0, warn = 0
  for (const i of tris) {
    const p = chart.palaces[i] as any
    const brightness = p.brightness || {}
    for (const k of Object.keys(brightness)) {
      const b = brightness[k]
      if (b === 'miao' || b === 'wang') good++
      if (b === 'xian' || b === 'ji') warn++
    }
  }
  const summary = good >= warn ? '趋势偏吉' : '需谨慎'
  const details = [`太极点:${palaceName}`, `优势:${good}`, `风险:${warn}`]
  return { summary, details }
}
