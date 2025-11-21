import { describe, it, expect } from 'vitest';
import { getYearStemBranch } from './stem-branch';

describe('getYearStemBranch', () => {
  it('1984 为甲子', () => {
    const sb = getYearStemBranch(new Date('1984-01-01T00:00:00Z'));
    expect(sb.stem).toBe('甲');
    expect(sb.branch).toBe('子');
  });
  it('1990 为庚午', () => {
    const sb = getYearStemBranch(new Date('1990-06-01T00:00:00Z'));
    expect(sb.stem).toBe('庚');
    expect(sb.branch).toBe('午');
  });
  it('2000 为庚辰', () => {
    const sb = getYearStemBranch(new Date('2000-01-01T00:00:00Z'));
    expect(sb.stem).toBe('庚');
    expect(sb.branch).toBe('辰');
  });
});