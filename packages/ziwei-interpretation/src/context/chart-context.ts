import type { Chart, Mutagen, Palace, Star } from '@ziweidoushu/core';
import {
  getBrightnessLabel,
  jiaGongIndices,
  oppositeIndex,
  sanfangIndices,
} from '@ziweidoushu/core';

const MUTAGEN_LABEL: Record<Mutagen, string> = {
  lu: '禄',
  quan: '权',
  ke: '科',
  ji: '忌',
};

export class ChartContext {
  readonly chart: Chart;

  constructor(chart: Chart) {
    this.chart = chart;
  }

  get soulIndex(): number {
    return this.chart.soulIndex;
  }

  get bodyIndex(): number {
    return this.chart.bodyIndex;
  }

  getPalace(index: number): Palace {
    return this.chart.palaces[index];
  }

  getAllStars(palaceIndex: number): Star[] {
    const palace = this.getPalace(palaceIndex);
    return [...palace.majorStars, ...palace.minorStars, ...palace.adjectiveStars];
  }

  getStarNames(palaceIndex: number): string[] {
    return this.getAllStars(palaceIndex).map((s) => s.name);
  }

  getMajorStarNames(palaceIndex: number): string[] {
    return this.getPalace(palaceIndex).majorStars.map((s) => s.name);
  }

  /** 空宫借对宫主星 */
  getEffectiveMajorStars(palaceIndex: number): {
    stars: string[];
    borrowed: boolean;
    sourcePalaceIndex: number;
  } {
    const major = this.getMajorStarNames(palaceIndex);
    if (major.length > 0) {
      return { stars: major, borrowed: false, sourcePalaceIndex: palaceIndex };
    }
    const opposite = oppositeIndex(palaceIndex);
    return {
      stars: this.getMajorStarNames(opposite),
      borrowed: true,
      sourcePalaceIndex: opposite,
    };
  }

  getSanfangIndices(palaceIndex: number): number[] {
    return sanfangIndices(palaceIndex);
  }

  getOppositeIndex(palaceIndex: number): number {
    return oppositeIndex(palaceIndex);
  }

  getJiaGongIndices(palaceIndex: number): number[] {
    return jiaGongIndices(palaceIndex);
  }

  /** 三方四正内所有星名（含本宫） */
  getStarNamesInSanfang(palaceIndex: number): string[] {
    const names = new Set<string>();
    for (const idx of this.getSanfangIndices(palaceIndex)) {
      for (const name of this.getStarNames(idx)) {
        names.add(name);
      }
    }
    return [...names];
  }

  /** 会照：三方四正星名，不含本宫同宫 */
  getStarNamesMeeting(palaceIndex: number): string[] {
    const names = new Set<string>();
    for (const idx of this.getSanfangIndices(palaceIndex)) {
      if (idx === palaceIndex) continue;
      for (const name of this.getStarNames(idx)) {
        names.add(name);
      }
    }
    return [...names];
  }

  hasStarsInPalace(palaceIndex: number, stars: string[]): boolean {
    const names = this.getStarNames(palaceIndex);
    return stars.every((s) => names.includes(s));
  }

  hasStarsInSanfang(palaceIndex: number, stars: string[]): boolean {
    const names = this.getStarNamesInSanfang(palaceIndex);
    return stars.every((s) => names.includes(s));
  }

  hasAnyStarInSanfang(palaceIndex: number, stars: string[]): boolean {
    const names = this.getStarNamesInSanfang(palaceIndex);
    return stars.some((s) => names.includes(s));
  }

  /** 煞星：羊陀火铃空劫 */
  hasMaleficInSanfang(palaceIndex: number): boolean {
    const malefics = ['擎羊', '陀罗', '火星', '铃星', '地空', '地劫'];
    return malefics.some((s) => this.getStarNamesInSanfang(palaceIndex).includes(s));
  }

  /** 生年四化落点 */
  getNatalMutagens(): Array<{ star: string; type: Mutagen; palaceIndex: number }> {
    const result: Array<{ star: string; type: Mutagen; palaceIndex: number }> = [];
    for (const palace of this.chart.palaces) {
      for (const star of this.getAllStars(palace.index)) {
        if (star.mutagen) {
          result.push({ star: star.name, type: star.mutagen, palaceIndex: palace.index });
        }
      }
    }
    return result;
  }

  getMutagenLabel(type: Mutagen): string {
    return MUTAGEN_LABEL[type];
  }

  formatStarWithBrightness(star: Star, palaceIndex: number): string {
    const label = getBrightnessLabel(star.name, palaceIndex);
    const brightness = label || star.brightness || '';
    const mutagen = star.mutagen ? `化${this.getMutagenLabel(star.mutagen)}` : '';
    const parts = [star.name];
    if (brightness) parts.push(`(${brightness})`);
    if (mutagen) parts.push(mutagen);
    return parts.join('');
  }
}

export function createChartContext(chart: Chart): ChartContext {
  return new ChartContext(chart);
}
