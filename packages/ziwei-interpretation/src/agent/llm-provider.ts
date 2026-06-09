import { AGENT_SYSTEM_PROMPT } from './prompts';

export interface LlmConfig {
  apiKey?: string;
  baseUrl?: string;
  model?: string;
}

export interface LlmMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

export interface LlmCompletionResult {
  content: string;
  model: string;
  provider: 'openai-compatible' | 'grounded-fallback';
}

const DEFAULT_BASE_URL = 'https://api.openai.com/v1';
const DEFAULT_MODEL = 'gpt-4o-mini';

export function resolveLlmConfig(config?: LlmConfig): Required<LlmConfig> | null {
  const apiKey = config?.apiKey ?? process.env.OPENAI_API_KEY ?? process.env.ZIWEI_LLM_API_KEY;
  if (!apiKey) return null;
  return {
    apiKey,
    baseUrl: (config?.baseUrl ?? process.env.OPENAI_BASE_URL ?? DEFAULT_BASE_URL).replace(/\/$/, ''),
    model: config?.model ?? process.env.ZIWEI_LLM_MODEL ?? DEFAULT_MODEL,
  };
}

export async function completeWithLlm(
  messages: LlmMessage[],
  config?: LlmConfig
): Promise<LlmCompletionResult> {
  const resolved = resolveLlmConfig(config);
  if (!resolved) {
    throw new Error('LLM API key not configured');
  }

  const response = await fetch(`${resolved.baseUrl}/chat/completions`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${resolved.apiKey}`,
    },
    body: JSON.stringify({
      model: resolved.model,
      messages,
      temperature: 0.4,
      max_tokens: 1200,
    }),
  });

  if (!response.ok) {
    const errText = await response.text().catch(() => response.statusText);
    throw new Error(`LLM request failed (${response.status}): ${errText.slice(0, 200)}`);
  }

  const data = (await response.json()) as {
    choices?: Array<{ message?: { content?: string } }>;
    model?: string;
  };

  const content = data.choices?.[0]?.message?.content?.trim();
  if (!content) throw new Error('LLM returned empty content');

  return {
    content,
    model: data.model ?? resolved.model,
    provider: 'openai-compatible',
  };
}

export async function completeInterpretation(
  userPrompt: string,
  config?: LlmConfig
): Promise<LlmCompletionResult> {
  const resolved = resolveLlmConfig(config);
  if (!resolved) {
    return {
      content: '',
      model: 'grounded',
      provider: 'grounded-fallback',
    };
  }

  return completeWithLlm(
    [
      { role: 'system', content: AGENT_SYSTEM_PROMPT },
      { role: 'user', content: userPrompt },
    ],
    config
  );
}
