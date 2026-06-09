import { describe, it, expect } from 'vitest';
import { FiveElementsClass } from '../data/constants';
import { getStartIndex } from '../core/star-location';
import {
  locateMingShen,
  getMinorLimitPalaceForAge,
  getMinorLimitStartIndex
} from '../core/palace';
import { getChangSheng12 } from '../core/changsheng';
import { getBoShi12 } from '../core/boshi';
import { branchToIndex } from '../utils';

describe('典籍排盘规则（大德山人-紫微斗数精成）', () => {
  it('紫微星：水二局28日、木三局25日、火六局15日', () => {
    expect(getStartIndex(28, FiveElementsClass.water2nd).ziweiIndex).toBe(
      branchToIndex('卯')
    );
    expect(getStartIndex(25, FiveElementsClass.wood3rd).ziweiIndex).toBe(
      branchToIndex('子')
    );
    expect(getStartIndex(15, FiveElementsClass.fire6th).ziweiIndex).toBe(
      branchToIndex('丑')
    );
  });

  it('命身宫：农历三月辰时（书中例题）', () => {
    const { mingIndex, shenIndex } = locateMingShen(3, '辰');
    expect(mingIndex).toBe(branchToIndex('子'));
    expect(shenIndex).toBe(branchToIndex('申'));
  });

  it('长生十二神：男顺女逆', () => {
    const male = getChangSheng12(FiveElementsClass.water2nd, '男');
    const female = getChangSheng12(FiveElementsClass.water2nd, '女');
    const start = branchToIndex('申');
    expect(male[start]).toBe('长生');
    expect(male[branchToIndex('酉')]).toBe('沐浴');
    expect(female[start]).toBe('长生');
    expect(female[branchToIndex('未')]).toBe('沐浴');
  });

  it('博士十二神：阳男阴女顺、阴男阳女逆', () => {
    const lucun = branchToIndex('寅');
    const yangMale = getBoShi12(lucun, '男', '甲');
    const yinMale = getBoShi12(lucun, '男', '乙');
    expect(yangMale[lucun]).toBe('博士');
    expect(yangMale[branchToIndex('卯')]).toBe('力士');
    expect(yinMale[lucun]).toBe('博士');
    expect(yinMale[branchToIndex('丑')]).toBe('力士');
  });

  it('小限：寅年男命1岁在辰、2岁在巳', () => {
    expect(getMinorLimitStartIndex('寅')).toBe(branchToIndex('辰'));
    expect(
      getMinorLimitPalaceForAge({ age: 1, yearBranch: '寅', gender: '男' })
    ).toBe(branchToIndex('辰'));
    expect(
      getMinorLimitPalaceForAge({ age: 2, yearBranch: '寅', gender: '男' })
    ).toBe(branchToIndex('巳'));
    expect(
      getMinorLimitPalaceForAge({ age: 2, yearBranch: '寅', gender: '女' })
    ).toBe(branchToIndex('卯'));
  });
});
