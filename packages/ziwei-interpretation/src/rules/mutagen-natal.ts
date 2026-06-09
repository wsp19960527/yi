import { getMajorStarProperties } from '@ziweidoushu/core';
import type { ChartContext } from '../context/chart-context';
import type { Evidence, MutagenReading, SchoolId } from '../types';

const MUTAGEN_LABEL: Record<string, string> = {
  lu: '禄',
  quan: '权',
  ke: '科',
  ji: '忌',
};

const FALLBACK_MUTAGEN: Record<string, string> = {
  lu: '化禄主机缘、资源与收获倾向。',
  quan: '化权主主导、责任与压力并存。',
  ke: '化科主名声、学习、规则与名望。',
  ji: '化忌主反复、阻滞，宜谨慎应对。',
};

export function buildNatalMutagenReadings(
  ctx: ChartContext,
  school: SchoolId
): MutagenReading[] {
  return ctx.getNatalMutagens().map(({ star, type, palaceIndex }) => {
    const palace = ctx.getPalace(palaceIndex);
    const props = getMajorStarProperties(star);
    const effectKey = type as keyof NonNullable<typeof props>['mutagenEffects'];
    const effect =
      props?.mutagenEffects?.[effectKey] ||
      FALLBACK_MUTAGEN[type] ||
      `化${MUTAGEN_LABEL[type]}影响需结合宫位综合判断。`;

    const evidence: Evidence = {
      ruleId: `natal-mutagen-${type}`,
      school,
      palaceIndex,
      stars: [star],
      source: '生年四化',
    };

    return {
      type,
      star,
      palaceIndex,
      palaceName: palace.name,
      text: `${star}化${MUTAGEN_LABEL[type]}入${palace.name}：${effect}`,
      evidence,
    };
  });
}

export function summarizeMutagens(readings: MutagenReading[]): string[] {
  return readings.map((r) => r.text);
}
