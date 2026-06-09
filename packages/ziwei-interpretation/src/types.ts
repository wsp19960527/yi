import type { Branch, Chart, Mutagen, Stem } from '@ziweidoushu/core';

export type SchoolId = 'sanhe' | 'feixing' | 'lingdonglai';

export type Topic = 'overview' | 'marriage' | 'career' | 'health';

export type PalaceRelation = '同宫' | '三方' | '对宫' | '夹宫' | '其他';

export interface InterpretOptions {
  school?: SchoolId;
  topic?: Topic;
  focusPalaceIndex?: number;
  flowYear?: number;
}

export interface Evidence {
  ruleId: string;
  school: SchoolId;
  palaceIndex?: number;
  stars?: string[];
  relation?: PalaceRelation;
  source?: string;
  /** 典籍片段 ID，用于溯源 */
  snippetId?: string;
  /** 出处书名 */
  book?: string;
}

export interface PatternHit {
  id: string;
  name: string;
  school: SchoolId;
  palaceIndex?: number;
  text: string;
  evidence: Evidence;
}

export interface MutagenReading {
  type: Mutagen;
  star: string;
  palaceIndex: number;
  palaceName: string;
  text: string;
  evidence: Evidence;
}

export interface SelfMutagenReading {
  palaceIndex: number;
  palaceName: string;
  star: string;
  type: Mutagen;
  text: string;
  evidence: Evidence;
}

export interface OppositeInfluenceReading {
  palaceIndex: number;
  palaceName: string;
  oppositePalaceIndex: number;
  star: string;
  type: Mutagen;
  text: string;
  evidence: Evidence;
}

export interface PalaceStemTransform {
  palaceIndex: number;
  palaceName: string;
  stem: Stem;
  lu: string[];
  quan: string[];
  ke: string[];
  ji: string[];
}

export interface InterpretSection {
  title: string;
  bullets: string[];
  evidence: Evidence[];
}

export interface PalaceInterpretation {
  palaceIndex: number;
  palaceName: string;
  branch: Branch;
  summary: string;
  sections: InterpretSection[];
}

export interface InterpretationResult {
  school: SchoolId;
  summary: string;
  sections: InterpretSection[];
  patterns: PatternHit[];
  mutagens: MutagenReading[];
  palaceTransforms?: PalaceStemTransform[];
  selfMutagens?: SelfMutagenReading[];
  oppositeInfluences?: OppositeInfluenceReading[];
  warnings: string[];
  focusPalace?: PalaceInterpretation;
}

export type AgentMode = 'grounded' | 'llm';

export interface AgentStep {
  tool: string;
  summary: string;
}

export interface LlmConfig {
  apiKey?: string;
  baseUrl?: string;
  model?: string;
}

export interface AgentOptions extends InterpretOptions {
  /** grounded：规则+RAG 模板综述；llm：调用 OpenAI 兼容 API */
  mode?: AgentMode;
  userQuestion?: string;
  ragLimit?: number;
  llm?: LlmConfig;
}

export interface AgentMeta {
  mode: AgentMode;
  steps: AgentStep[];
  ragHits: import('./rag/types').RagHit[];
  narrative: string;
  llmModel?: string;
}

export interface AgentInterpretationResult extends InterpretationResult {
  agent: AgentMeta;
}

export interface PatternRule {
  id: string;
  name: string;
  school: SchoolId;
  text: string;
  priority: number;
  detect: (ctx: import('./context/chart-context').ChartContext) => PatternHit | null;
}

export type { Chart };
