import { describe, it, expect } from 'vitest';
import { computeChart } from '../index';

describe('computeChart', () => {
  it('返回包含12宫的基础盘并标记命身宫', () => {
    const birth = { 
      date: new Date('1990-06-01T03:00:00Z'),
      gender: '男' as const
    };
    const chart = computeChart(birth);
    
    expect(chart.palaces.length).toBe(12);
    
    const ming = chart.palaces.find((p) => p.isSoulPalace);
    const shen = chart.palaces.find((p) => p.isBodyPalace);
    
    expect(ming).toBeTruthy();
    expect(shen).toBeTruthy();
    expect(typeof chart.yearStemBranch.stem).toBe('string');
    expect(typeof chart.yearStemBranch.branch).toBe('string');
  });

  it('命盘包含星曜信息', () => {
    const birth = {
      date: new Date('1990-01-01T12:00:00Z'),
      gender: '女' as const
    };
    const chart = computeChart(birth);
    
    // 检查每个宫位都有星曜数组
    chart.palaces.forEach(palace => {
      expect(Array.isArray(palace.majorStars)).toBe(true);
      expect(Array.isArray(palace.minorStars)).toBe(true);
      expect(Array.isArray(palace.adjectiveStars)).toBe(true);
    });
    
    // 检查有主星被安置
    const totalMajorStars = chart.palaces.reduce((sum, p) => sum + p.majorStars.length, 0);
    expect(totalMajorStars).toBeGreaterThan(0);
  });

  it('五行局计算正确', () => {
    const birth = {
      date: new Date('2000-01-01T00:00:00Z'),
      gender: '男' as const
    };
    const chart = computeChart(birth);
    
    expect(chart.fiveElementsClass).toBeGreaterThanOrEqual(2);
    expect(chart.fiveElementsClass).toBeLessThanOrEqual(6);
    expect(['水二局', '木三局', '金四局', '土五局', '火六局']).toContain(chart.fiveElementsName);
  });

  it('长生十二神排布正确', () => {
    const birth = {
      date: new Date('1995-05-15T08:00:00Z'),
      gender: '女' as const
    };
    const chart = computeChart(birth);
    
    // 检查每个宫位都有长生十二神
    chart.palaces.forEach(palace => {
      expect(palace.changsheng12).toBeTruthy();
      expect(palace.changsheng12.length).toBeGreaterThan(0);
    });
    
    // 检查长生十二神不重复
    const changshengSet = new Set(chart.palaces.map(p => p.changsheng12).filter(Boolean));
    expect(changshengSet.size).toBe(12);
  });

  it('大限信息计算正确', () => {
    const birth = {
      date: new Date('1990-03-20T10:00:00Z'),
      gender: '男' as const
    };
    const chart = computeChart(birth);
    
    // 检查命宫有大限信息
    const mingPalace = chart.palaces.find(p => p.isSoulPalace);
    expect(mingPalace?.decadal).toBeTruthy();
    expect(mingPalace?.decadal?.range[0]).toBeGreaterThan(0);
    expect(mingPalace?.ages.length).toBeGreaterThan(0);
  });

  it('生肖和星座信息正确', () => {
    const birth = {
      date: new Date('1988-04-15T14:00:00Z'),
      gender: '男' as const
    };
    const chart = computeChart(birth);
    
    // 1988年是龙年
    expect(chart.zodiac).toBe('龙');
    // 4月15日是白羊座
    expect(chart.sign).toBe('白羊座');
  });
});
