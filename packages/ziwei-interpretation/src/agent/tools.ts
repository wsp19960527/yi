import type { ChartContext } from '../context/chart-context';
import { createChartContext } from '../context/chart-context';
import { interpretFeixing } from '../schools/feixing';
import { interpretLingdonglai } from '../schools/lingdonglai';
import { interpretSanhe } from '../schools/sanhe';
import { detectPatterns } from '../rules/pattern-detector';
import { interpretTopic } from '../rules/topic';
import { retrieveBookContext } from '../rag/retrieve';
import type { Chart, InterpretOptions, InterpretationResult, SchoolId, Topic } from '../types';
import type { RagHit } from '../rag/types';
import type { PatternHit } from '../types';

function runInterpret(chart: Chart, options: InterpretOptions): InterpretationResult {
  const ctx = createChartContext(chart);
  const school = options.school ?? 'sanhe';
  switch (school) {
    case 'feixing':
      return interpretFeixing(ctx, options);
    case 'lingdonglai':
      return interpretLingdonglai(ctx, options);
    default:
      return interpretSanhe(ctx, options);
  }
}

export interface AgentToolContext {
  chart: Chart;
  ctx: ChartContext;
  school: SchoolId;
}

export interface AgentToolResult<T = unknown> {
  name: string;
  summary: string;
  data: T;
}

export async function toolInterpretChart(
  toolCtx: AgentToolContext,
  options: InterpretOptions
): Promise<AgentToolResult<InterpretationResult>> {
  const result = runInterpret(toolCtx.chart, options);
  return {
    name: 'interpretChart',
    summary: `生成${options.school ?? 'sanhe'}派结构化解读，${result.sections.length} 个段落`,
    data: result,
  };
}

export async function toolDetectPatterns(
  toolCtx: AgentToolContext,
  school: SchoolId
): Promise<AgentToolResult<PatternHit[]>> {
  const hits = detectPatterns(toolCtx.ctx, school);
  return {
    name: 'detectPatterns',
    summary: hits.length ? `命中格局：${hits.map((h) => h.name).join('、')}` : '未命中精选格局',
    data: hits,
  };
}

export async function toolRetrieveRag(
  toolCtx: AgentToolContext,
  params: {
    patternNames?: string[];
    topic?: Topic;
    userQuestion?: string;
    limit?: number;
  }
): Promise<AgentToolResult<RagHit[]>> {
  const hits = retrieveBookContext(toolCtx.ctx, {
    ...params,
    school: toolCtx.school,
    patternNames: params.patternNames,
  });
  return {
    name: 'retrieveBookContext',
    summary: `RAG 召回 ${hits.length} 条典籍片段${hits[0] ? `（${hits[0].book}）` : ''}`,
    data: hits,
  };
}

export async function toolInterpretTopic(
  toolCtx: AgentToolContext,
  topic: Exclude<Topic, 'overview'>,
  school: SchoolId
): Promise<AgentToolResult<InterpretationResult['sections'][0]>> {
  const section = interpretTopic(toolCtx.chart, topic, { school });
  return {
    name: 'interpretTopic',
    summary: `主题「${section.title}」${section.bullets.length} 条`,
    data: section,
  };
}

export function createAgentToolContext(chart: Chart, school: SchoolId): AgentToolContext {
  return {
    chart,
    ctx: createChartContext(chart),
    school,
  };
}
