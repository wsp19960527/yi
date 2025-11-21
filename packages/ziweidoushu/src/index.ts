import type { BirthInfo, Chart, Palace } from './types';
import { getGanZhiFromDate } from './utils/lunar';
import { buildPalaceWheel, locateMingShen } from './core/palace';

export function computeChart(birth: BirthInfo): Chart {
  const gz = getGanZhiFromDate(birth.date);
  const wheel = buildPalaceWheel();
  const { mingIndex, shenIndex } = locateMingShen(gz.lunarMonth, gz.hour.branch);
  const palaces: Palace[] = wheel.map((pos) => ({
    index: pos.index,
    name: pos.name,
    branch: pos.branch,
    stars: [],
    isMing: pos.index === mingIndex || undefined,
    isShen: pos.index === shenIndex || undefined,
  }));
  return {
    stemBranchYear: gz.year,
    stemBranchMonth: gz.month,
    stemBranchDay: gz.day,
    stemBranchHour: gz.hour,
    palaces,
  };
}

export type { BirthInfo, Chart };
