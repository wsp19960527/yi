import { describe, it, expect } from 'vitest';
import { computeChart } from './index';

describe('computeChart', () => {
  it('返回包含12宫的基础盘并标记命身宫', () => {
    const birth = { date: new Date('1990-06-01T03:00:00Z') };
    const chart = computeChart(birth);
    expect(chart.palaces.length).toBe(12);
    const ming = chart.palaces.find((p) => p.isMing);
    const shen = chart.palaces.find((p) => p.isShen);
    expect(ming).toBeTruthy();
    expect(shen).toBeTruthy();
    expect(chart.stemBranchYear.stem).toBeTypeOf('string');
    expect(chart.stemBranchMonth.branch).toBeTypeOf('string');
    expect(chart.stemBranchDay.stem).toBeTypeOf('string');
    expect(chart.stemBranchHour.branch).toBeTypeOf('string');
  });
});
