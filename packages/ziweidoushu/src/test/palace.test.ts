import { describe, it, expect } from 'vitest';
import { locateMingShen, getHoroscope, getPalaceNames } from '../core/palace';
import { branchToIndex } from '../utils';
import { FiveElementsClass } from '../data/constants';

describe('locateMingShen', () => {
  it('农历三月辰时：命宫在子、身宫在申', () => {
    const { mingIndex, shenIndex } = locateMingShen(3, '辰');
    expect(mingIndex).toBe(branchToIndex('子'));
    expect(shenIndex).toBe(branchToIndex('申'));
  });
});

describe('getPalaceNames 逆时针排宫', () => {
  it('命宫在寅时：兄在丑、父在卯', () => {
    const soulIndex = branchToIndex('寅');
    const names = getPalaceNames(soulIndex);
    expect(names[soulIndex]).toBe('命宫');
    expect(names[branchToIndex('丑')]).toBe('兄弟宫');
    expect(names[branchToIndex('卯')]).toBe('父母宫');
  });
});

describe('getHoroscope 大限顺逆', () => {
  const soulIndex = branchToIndex('寅');

  it('阳男顺行：第二步大限在父母宫（卯）', () => {
    const { decadals } = getHoroscope({
      soulIndex,
      fiveElements: FiveElementsClass.wood3rd,
      yearStem: '庚',
      gender: '男'
    });
    const names = getPalaceNames(soulIndex);
    const parentIdx = branchToIndex('卯');
    expect(names[parentIdx]).toBe('父母宫');
    expect(decadals[soulIndex]?.range).toEqual([3, 12]);
    expect(decadals[parentIdx]?.range).toEqual([13, 22]);
  });

  it('阴男逆行：第二步大限在兄弟宫（丑）', () => {
    const { decadals } = getHoroscope({
      soulIndex,
      fiveElements: FiveElementsClass.wood3rd,
      yearStem: '辛',
      gender: '男'
    });
    const names = getPalaceNames(soulIndex);
    const siblingIdx = branchToIndex('丑');
    expect(names[siblingIdx]).toBe('兄弟宫');
    expect(decadals[siblingIdx]?.range).toEqual([13, 22]);
  });
});
