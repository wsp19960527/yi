import type { InterpretationResult } from '../types';
import type { RagHit } from '../rag/types';
import type { PatternHit } from '../types';

export const AGENT_SYSTEM_PROMPT = `你是一位精通紫微斗数的专业解盘师。
你必须基于提供的「结构化命盘事实」与「典籍检索片段」作答，不得编造盘中不存在的星曜或格局。
回答要求：
1. 先给出 2-3 句总论摘要
2. 分「命宫要点」「格局与四化」「感情/事业/健康」简述（有则写，无则略）
3. 引用典籍时标注书名
4. 语气温和、客观，末尾提醒仅供参考`;

export function buildAgentUserPrompt(params: {
  chartSummary: string;
  ruleResult: InterpretationResult;
  patterns: PatternHit[];
  ragHits: RagHit[];
  userQuestion?: string;
}): string {
  const { chartSummary, ruleResult, patterns, ragHits, userQuestion } = params;

  const sections = ruleResult.sections
    .map((s) => `【${s.title}】\n${s.bullets.map((b) => `- ${b}`).join('\n')}`)
    .join('\n\n');

  const patternBlock = patterns.length
    ? patterns.map((p) => `- ${p.name}：${p.text}`).join('\n')
    : '- 未命中精选格局';

  const ragBlock = ragHits.length
    ? ragHits.map((h, i) => `[${i + 1}] ${h.citation}`).join('\n')
    : '- 无典籍片段';

  return [
    '## 命盘概要',
    chartSummary,
    '',
    '## 规则引擎输出',
    sections,
    '',
    '## 格局',
    patternBlock,
    '',
    '## 典籍检索（RAG）',
    ragBlock,
    userQuestion ? `\n## 用户追问\n${userQuestion}` : '',
    '',
    '请基于以上信息给出完整解盘。',
  ].join('\n');
}

export function buildChartSummary(chart: {
  gender: string;
  fiveElementsName: string;
  yearStemBranch: { stem: string; branch: string };
  soul: string;
  body: string;
  soulPalace: { branch: string; stars: string[] };
}): string {
  const { gender, fiveElementsName, yearStemBranch, soul, body, soulPalace } = chart;
  return [
    `${gender}命，${yearStemBranch.stem}${yearStemBranch.branch}年，${fiveElementsName}`,
    `命主${soul}，身主${body}`,
    `命宫在${soulPalace.branch}，主星：${soulPalace.stars.join('、') || '借星'}`,
  ].join('；');
}
