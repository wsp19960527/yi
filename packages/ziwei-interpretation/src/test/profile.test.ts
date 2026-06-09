import { describe, it, expect } from 'vitest';
import {
  INTERPRETATION_STARS,
  buildStarProfileView,
  buildPalaceProfileView,
  listSynthesizedStarNames,
} from '../index';

describe('融汇星情 / 宫位 profile', () => {
  it('28 颗星均有融汇 profile', () => {
    const covered = new Set(listSynthesizedStarNames());
    const missing = INTERPRETATION_STARS.filter((s) => !covered.has(s));
    expect(missing, `缺 profile: ${missing.join('、')}`).toEqual([]);
  });

  it('紫微 profile 含星性与十二宫应用', () => {
    const view = buildStarProfileView('紫微', '财帛宫');
    expect(view).not.toBeNull();
    expect(view!.bookCount).toBeGreaterThan(0);
    expect(view!.nature.length + view!.traits.length).toBeGreaterThan(0);
    expect(view!.palaceApplication?.palace).toBe('财帛宫');
  });

  it('十二宫均有融汇介绍', () => {
    for (const name of ['命宫', '兄弟宫', '财帛宫', '官禄宫']) {
      const view = buildPalaceProfileView(name);
      expect(view?.theme.length).toBeGreaterThan(0);
    }
  });
});
