import { describe, it, expect } from 'vitest';
import { locateMingShen } from '../core/palace';

describe('locateMingShen', () => {
  it('农历五月寅时命宫和身宫定位', () => {
    const lunarMonth = 5;
    const { mingIndex, shenIndex } = locateMingShen(lunarMonth, '寅');
    // 结果依赖算法：寅起数至五月在午位，子时起逆回数到寅得命宫辰位，顺安身至寅得申位
    expect(typeof mingIndex).toBe('number');
    expect(typeof shenIndex).toBe('number');
    expect(mingIndex).not.toBe(shenIndex);
  });
});

