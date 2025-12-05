import type { Chart } from '../types'
import { sanfangIndices } from './relations'

export type Analysis = { summary: string; details: string[] }

export function analyze(chart: Chart): Analysis {
  const ming = chart.palaces.find(p => p.isMing)
  const details: string[] = []
  if (!ming) return { summary: '基础分析完成', details }
  const tris = sanfangIndices(ming.index)
  let good = 0
  let warn = 0
  for (const i of tris) {
    const p = chart.palaces[i] as any
    const brightness = p.brightness || {}
    for (const k of Object.keys(brightness)) {
      const b = brightness[k]
      if (b === 'miao' || b === 'wang') good++
      if (b === 'ji' || b === 'xian') warn++
    }
  }
  details.push(`三方四正亮度优势: ${good}`)
  details.push(`三方四正风险指示: ${warn}`)
  const summary = good >= warn ? '总体趋势偏吉' : '总体趋势需谨慎'
  return { summary, details }
}
