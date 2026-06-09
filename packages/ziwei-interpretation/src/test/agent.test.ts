import { describe, it, expect } from 'vitest';
import { computeChart } from '@ziweidoushu/core';
import { interpretChartWithAgent } from '../agent/interpret-agent';

describe('解盘 Agent', () => {
  it('grounded 模式：规则引擎 + RAG + Agent 综述', async () => {
    const chart = computeChart({
      date: new Date('1964-03-31T02:00:00'),
      gender: '女',
    });

    const result = await interpretChartWithAgent(chart, {
      school: 'sanhe',
      mode: 'grounded',
    });

    expect(result.agent.mode).toBe('grounded');
    expect(result.agent.steps.length).toBeGreaterThanOrEqual(3);
    expect(result.agent.ragHits.length).toBeGreaterThan(0);
    expect(result.agent.narrative.length).toBeGreaterThan(0);
    expect(result.sections.some((s) => s.title === 'RAG 典籍检索')).toBe(true);
    expect(result.sections.some((s) => s.title === 'Agent 解盘综述')).toBe(true);
  });

  it('Agent 步骤包含 interpretChart / detectPatterns / retrieveBookContext', async () => {
    const chart = computeChart({
      date: new Date('1995-06-24T02:00:00'),
      gender: '男',
    });

    const result = await interpretChartWithAgent(chart, { school: 'lingdonglai' });
    const tools = result.agent.steps.map((s) => s.tool);
    expect(tools).toContain('interpretChart');
    expect(tools).toContain('detectPatterns');
    expect(tools).toContain('retrieveBookContext');
  });

  it('llm 模式无 API Key 时降级为 grounded', async () => {
    const chart = computeChart({
      date: new Date('1874-04-22T08:00:00'),
      gender: '男',
    });

    const result = await interpretChartWithAgent(chart, {
      mode: 'llm',
      llm: { apiKey: '' },
    });

    expect(result.agent.mode).toBe('grounded');
    expect(result.agent.narrative.length).toBeGreaterThan(0);
  });
});
