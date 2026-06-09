import type { Chart } from '@ziweidoushu/core';
import { resolveBorrowStars } from '../compute/borrow-star';
import { formatRagCitation } from '../rag/retrieve';
import type { RagHit } from '../rag/types';
import type {
  AgentInterpretationResult,
  AgentMode,
  AgentOptions,
  AgentStep,
  InterpretSection,
  InterpretationResult,
  SchoolId,
} from '../types';
import { completeInterpretation } from './llm-provider';
import { buildAgentUserPrompt, buildChartSummary } from './prompts';
import {
  createAgentToolContext,
  toolDetectPatterns,
  toolInterpretChart,
  toolRetrieveRag,
} from './tools';

function composeGroundedNarrative(
  base: InterpretationResult,
  ragHits: RagHit[]
): string {
  const parts = [base.summary];

  if (base.patterns.length) {
    parts.push(`格局方面，命中${base.patterns.map((p) => p.name).join('、')}，${base.patterns[0].text}`);
  }

  if (ragHits.length) {
    parts.push(`典籍参考：${ragHits.slice(0, 2).map((h) => h.citation).join(' ')}`);
  }

  parts.push('以上解读综合规则引擎与 RAG 典籍检索，供参考。');
  return parts.join(' ');
}

function buildRagSection(ragHits: RagHit[]): InterpretSection {
  return {
    title: 'RAG 典籍检索',
    bullets: ragHits.map((h) => `${formatRagCitation(h)}（相关度 ${h.score.toFixed(2)}）`),
    evidence: ragHits.map((h, i) => ({
      ruleId: `rag-${h.chunkId}`,
      school: 'sanhe' as const,
      source: `${h.book} · ${h.category}`,
    })),
  };
}

function buildAgentSection(narrative: string, mode: AgentMode): InterpretSection {
  return {
    title: mode === 'llm' ? 'AI 解盘综述' : 'Agent 解盘综述',
    bullets: narrative.split(/\n+/).filter(Boolean),
    evidence: [{ ruleId: 'agent-narrative', school: 'sanhe', source: `解盘Agent · ${mode}` }],
  };
}

function mergeAgentSections(
  base: InterpretationResult,
  ragHits: RagHit[],
  narrative: string,
  mode: AgentMode
): InterpretationResult['sections'] {
  const withoutOldRag = base.sections.filter((s) => s.title !== '典籍参考' && s.title !== 'RAG 典籍检索');
  const sections = [...withoutOldRag];

  if (narrative) {
    sections.push(buildAgentSection(narrative, mode));
  }

  if (ragHits.length) {
    sections.push(buildRagSection(ragHits));
  }

  return sections;
}

/**
 * @deprecated Phase 2 迁至 @ziweidoushu/agent-api。Phase 1 请使用 retrieveBookContext + interpretChart。
 */
export async function interpretChartWithAgent(
  chart: Chart,
  options: AgentOptions = {}
): Promise<AgentInterpretationResult> {
  const school: SchoolId = options.school ?? 'sanhe';
  const mode: AgentMode = options.mode ?? 'grounded';
  const toolCtx = createAgentToolContext(chart, school);
  const steps: AgentStep[] = [];

  const interpretRes = await toolInterpretChart(toolCtx, { ...options, school });
  steps.push({ tool: interpretRes.name, summary: interpretRes.summary });
  const base = interpretRes.data;

  const patternRes = await toolDetectPatterns(toolCtx, school);
  steps.push({ tool: patternRes.name, summary: patternRes.summary });
  const patterns = patternRes.data;

  const ragRes = await toolRetrieveRag(toolCtx, {
    patternNames: patterns.map((p) => p.name),
    topic: options.topic,
    userQuestion: options.userQuestion,
    limit: options.ragLimit ?? 5,
  });
  steps.push({ tool: ragRes.name, summary: ragRes.summary });
  const ragHits = ragRes.data;

  const borrow = resolveBorrowStars(toolCtx.ctx, toolCtx.ctx.soulIndex);
  const chartSummary = buildChartSummary({
    gender: chart.gender,
    fiveElementsName: chart.fiveElementsName,
    yearStemBranch: chart.yearStemBranch,
    soul: chart.soul,
    body: chart.body,
    soulPalace: {
      branch: toolCtx.ctx.getPalace(toolCtx.ctx.soulIndex).branch,
      stars: borrow.stars,
    },
  });

  let narrative = '';
  let llmModel: string | undefined;
  let effectiveMode: AgentMode = mode;

  if (mode === 'llm') {
    const userPrompt = buildAgentUserPrompt({
      chartSummary,
      ruleResult: base,
      patterns,
      ragHits,
      userQuestion: options.userQuestion,
    });

    try {
      const llm = await completeInterpretation(userPrompt, options.llm);
      if (llm.content) {
        narrative = llm.content;
        llmModel = llm.model;
        effectiveMode = 'llm';
      } else {
        narrative = composeGroundedNarrative(base, ragHits);
        effectiveMode = 'grounded';
      }
    } catch {
      narrative = composeGroundedNarrative(base, ragHits);
      effectiveMode = 'grounded';
    }
  } else {
    narrative = composeGroundedNarrative(base, ragHits);
  }

  const sections = mergeAgentSections(base, ragHits, narrative, effectiveMode);

  return {
    ...base,
    summary: narrative.split(/[。！？\n]/)[0] || base.summary,
    sections,
    agent: {
      mode: effectiveMode,
      steps,
      ragHits,
      narrative,
      llmModel,
    },
  };
}

export async function retrieveForChart(chart: Chart, options: AgentOptions = {}) {
  const school = options.school ?? 'sanhe';
  const toolCtx = createAgentToolContext(chart, school);
  const patterns = (await toolDetectPatterns(toolCtx, school)).data;
  return toolRetrieveRag(toolCtx, {
    patternNames: patterns.map((p) => p.name),
    topic: options.topic,
    userQuestion: options.userQuestion,
    limit: options.ragLimit ?? 5,
  });
}
