import { describe, it, expect } from 'vitest';
import { resolveBirthDate, validateLunarYmd } from '../utils/lunar';
import { computeChart } from '../index';

describe('农历输入', () => {
  it('农历 1998年9月18日 转为阳历 1998-11-06', () => {
    const date = resolveBirthDate({
      calendar: 'lunar',
      year: 1998,
      month: 9,
      day: 18,
      hour: 20
    });
    expect(date.getFullYear()).toBe(1998);
    expect(date.getMonth()).toBe(10);
    expect(date.getDate()).toBe(6);
  });

  it('农历排盘显示对应农历日期', () => {
    const date = resolveBirthDate({
      calendar: 'lunar',
      year: 1998,
      month: 9,
      day: 18,
      hour: 20
    });
    const chart = computeChart({ date, gender: '女' });
    expect(chart.lunarDate.year).toBe(1998);
    expect(chart.lunarDate.month).toBe(9);
    expect(chart.lunarDate.day).toBe(18);
    expect(chart.solarDate).toBe('1998-11-06');
  });

  it('非法农历日期校验失败', () => {
    expect(validateLunarYmd(1998, 9, 31)).toBe(false);
  });
});
