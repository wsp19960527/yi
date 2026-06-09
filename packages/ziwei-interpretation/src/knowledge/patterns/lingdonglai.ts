import type { ChartContext } from '../../context/chart-context';
import type { PatternHit, PatternRule, SchoolId } from '../../types';

const FALL_PALACES = new Set(['亥', '子']);
const RISE_PALACES = new Set(['午', '未']);

function hit(
  rule: Omit<PatternRule, 'detect'>,
  ctx: ChartContext,
  palaceIndex: number,
  stars?: string[],
  relation?: PatternHit['evidence']['relation']
): PatternHit {
  return {
    id: rule.id,
    name: rule.name,
    school: rule.school,
    palaceIndex,
    text: rule.text,
    evidence: {
      ruleId: rule.id,
      school: rule.school,
      palaceIndex,
      stars,
      relation,
      source: '令东来格局',
    },
  };
}

export const LINGDONGLAI_PATTERNS: PatternRule[] = [
  {
    id: 'zifu-tonggong',
    name: '紫府同宫',
    school: 'lingdonglai',
    text: '紫微天府同宫，主稳重有格局，宜发挥统御与守成并重的优势。',
    priority: 10,
    detect(ctx) {
      for (const palace of ctx.chart.palaces) {
        if (ctx.hasStarsInPalace(palace.index, ['紫微', '天府'])) {
          return hit(this, ctx, palace.index, ['紫微', '天府'], '同宫');
        }
      }
      return null;
    },
  },
  {
    id: 'zifu-chaoyuan',
    name: '紫府朝垣',
    school: 'lingdonglai',
    text: '紫微天府会照命宫，有朝拱之象，主贵人缘与整体格局提升。',
    priority: 9,
    detect(ctx) {
      if (ctx.hasStarsInPalace(ctx.soulIndex, ['紫微', '天府'])) return null;
      const meeting = ctx.getStarNamesMeeting(ctx.soulIndex);
      if (meeting.includes('紫微') && meeting.includes('天府')) {
        return hit(this, ctx, ctx.soulIndex, ['紫微', '天府'], '三方');
      }
      return null;
    },
  },
  {
    id: 'jiyue-tongliang',
    name: '机月同梁',
    school: 'lingdonglai',
    text: '机月同梁会于命三方，主谋虑、服务、制度或顾问类发展较顺。',
    priority: 8,
    detect(ctx) {
      if (ctx.hasStarsInSanfang(ctx.soulIndex, ['天机', '太阴', '天同', '天梁'])) {
        return hit(this, ctx, ctx.soulIndex, ['天机', '太阴', '天同', '天梁'], '三方');
      }
      return null;
    },
  },
  {
    id: 'shapolang',
    name: '杀破狼',
    school: 'lingdonglai',
    text: '杀破狼会于命三方，人生变动大，宜主动开拓、勇于转型。',
    priority: 8,
    detect(ctx) {
      if (ctx.hasStarsInSanfang(ctx.soulIndex, ['七杀', '破军', '贪狼'])) {
        return hit(this, ctx, ctx.soulIndex, ['七杀', '破军', '贪狼'], '三方');
      }
      return null;
    },
  },
  {
    id: 'lianzhen-qingbai',
    name: '廉贞清白格',
    school: 'lingdonglai',
    text: '廉贞守命身而少煞扰，主原则性强，宜在制度或专业领域深耕。',
    priority: 7,
    detect(ctx) {
      const targets = [ctx.soulIndex, ctx.bodyIndex];
      for (const idx of targets) {
        const names = ctx.getStarNames(idx);
        if (!names.includes('廉贞')) continue;
        if (ctx.hasMaleficInSanfang(idx)) continue;
        return hit(this, ctx, idx, ['廉贞'], '同宫');
      }
      return null;
    },
  },
  {
    id: 'juji-tonglin',
    name: '巨机同临格',
    school: 'lingdonglai',
    text: '巨门天机同宫，主口才与思虑并重，宜沟通、策划、研究类工作。',
    priority: 7,
    detect(ctx) {
      for (const palace of ctx.chart.palaces) {
        if (ctx.hasStarsInPalace(palace.index, ['巨门', '天机'])) {
          return hit(this, ctx, palace.index, ['巨门', '天机'], '同宫');
        }
      }
      return null;
    },
  },
  {
    id: 'riyue-fanbei',
    name: '日月反背',
    school: 'lingdonglai',
    text: '日月失辉，宜注意外显与内在节奏失调，凡事留有余地。',
    priority: 6,
    detect(ctx) {
      for (const palace of ctx.chart.palaces) {
        const sun = palace.majorStars.find((s) => s.name === '太阳');
        const moon = palace.majorStars.find((s) => s.name === '太阴');
        const sunFall = sun && (FALL_PALACES.has(palace.branch) || sun.brightness === 'xian' || sun.brightness === 'ji');
        const moonFall = moon && (RISE_PALACES.has(palace.branch) || moon.brightness === 'xian' || moon.brightness === 'ji');
        if (sunFall && moonFall) {
          return hit(this, ctx, palace.index, ['太阳', '太阴'], '同宫');
        }
      }
      for (const palace of ctx.chart.palaces) {
        const sun = palace.majorStars.find((s) => s.name === '太阳');
        if (sun && (FALL_PALACES.has(palace.branch) || sun.brightness === 'xian')) {
          const moonPalace = ctx.chart.palaces.find((p) => p.majorStars.some((s) => s.name === '太阴'));
          if (moonPalace && (RISE_PALACES.has(moonPalace.branch) || moonPalace.majorStars.find((s) => s.name === '太阴')?.brightness === 'xian')) {
            return hit(this, ctx, ctx.soulIndex, ['太阳', '太阴'], '三方');
          }
        }
      }
      return null;
    },
  },
  {
    id: 'kequanlu-jia',
    name: '科权禄夹',
    school: 'lingdonglai',
    text: '科权禄夹命，整体助力较多，宜把握资源与机会。',
    priority: 7,
    detect(ctx) {
      const [left, right] = ctx.getJiaGongIndices(ctx.soulIndex);
      const leftMutagens = ctx.getAllStars(left).filter((s) => s.mutagen && ['ke', 'quan', 'lu'].includes(s.mutagen));
      const rightMutagens = ctx.getAllStars(right).filter((s) => s.mutagen && ['ke', 'quan', 'lu'].includes(s.mutagen));
      const types = new Set([...leftMutagens, ...rightMutagens].map((s) => s.mutagen));
      if (types.size >= 2 && leftMutagens.length + rightMutagens.length >= 2) {
        const stars = [...leftMutagens, ...rightMutagens].map((s) => s.name);
        return hit(this, ctx, ctx.soulIndex, stars, '夹宫');
      }
      return null;
    },
  },
  {
    id: 'matou-daijian',
    name: '马头带箭',
    school: 'lingdonglai',
    text: '天马与禄同会，主动中求财、外出发展机会较多。',
    priority: 6,
    detect(ctx) {
      for (const palace of ctx.chart.palaces) {
        const names = ctx.getStarNames(palace.index);
        const hasMa = names.includes('天马');
        const hasLu = names.includes('禄存') || ctx.getAllStars(palace.index).some((s) => s.mutagen === 'lu');
        if (hasMa && hasLu) {
          return hit(this, ctx, palace.index, ['天马', '禄存'], '同宫');
        }
      }
      const sanfang = ctx.getStarNamesInSanfang(ctx.soulIndex);
      if (sanfang.includes('天马') && (sanfang.includes('禄存') || ctx.getNatalMutagens().some((m) => m.type === 'lu'))) {
        return hit(this, ctx, ctx.soulIndex, ['天马', '禄存'], '三方');
      }
      return null;
    },
  },
  {
    id: 'fuxiang-chaoyuan',
    name: '府相朝垣',
    school: 'lingdonglai',
    text: '天府天相会照命宫，主稳重建制、贵人扶持，宜管理协调类发展。',
    priority: 8,
    detect(ctx) {
      const meeting = ctx.getStarNamesMeeting(ctx.soulIndex);
      if (meeting.includes('天府') && meeting.includes('天相')) {
        return hit(this, ctx, ctx.soulIndex, ['天府', '天相'], '三方');
      }
      return null;
    },
  },
];

export function getPatternRules(school: SchoolId): PatternRule[] {
  if (school === 'lingdonglai') return LINGDONGLAI_PATTERNS;
  if (school === 'sanhe') {
    return LINGDONGLAI_PATTERNS.filter((p) =>
      ['zifu-tonggong', 'shapolang', 'jiyue-tongliang', 'fuxiang-chaoyuan'].includes(p.id)
    );
  }
  return [];
}
