/**
 * 无 LLM 时的结构化笔记生成（遵循与用户 prompt 相同的章节结构）
 */
import { INTERPRETATION_STARS } from '../src/knowledge/star-catalog.ts';

const STAR_SET = new Set(INTERPRETATION_STARS);
const PALACE_NAMES = [
  '命宫',
  '兄弟宫',
  '夫妻宫',
  '子女宫',
  '财帛宫',
  '疾厄宫',
  '迁移宫',
  '仆役宫',
  '交友宫',
  '官禄宫',
  '田宅宫',
  '福德宫',
  '父母宫',
];

function stripMarkup(text: string): string {
  return text
    .replace(/<[^>]+>/g, ' ')
    .replace(/\\n/g, '\n')
    .replace(/\s+/g, ' ')
    .trim();
}

function splitSentences(text: string): string[] {
  const normalized = stripMarkup(text.replace(/\n+/g, ' '));
  const byPunct = normalized
    .split(/(?<=[。！？；;])\s*/)
    .map((s) => s.trim())
    .filter((s) => s.length >= 8 && s.length <= 180);
  if (byPunct.length >= 2) return byPunct;

  return normalized
    .split(/[、，,；;]\s*/)
    .map((s) => s.trim())
    .filter((s) => s.length >= 6 && s.length <= 100);
}

function extractLines(body: string): string[] {
  return body
    .split('\n')
    .map((l) => stripMarkup(l.replace(/^#+\s*/, '').replace(/^[-*+•·]\s*/, '')))
    .filter((l) => l.length >= 6 && l.length <= 120 && !/^table|^<\/?/i.test(l));
}

function pickOverview(body: string): string {
  const paras = body
    .split(/\n{2,}/)
    .map((p) => stripMarkup(p.replace(/^#+\s*/, '')))
    .filter((p) => p.length >= 20 && !/^目录/.test(p));
  const sents = splitSentences(paras.slice(0, 3).join(' '));
  if (sents.length === 0) return '本章介绍紫微斗数相关内容，阐述基本概念与实务要点。';
  return sents.slice(0, 3).join('');
}

function extractSubTopics(body: string): Array<{ title: string; bullets: string[] }> {
  const topics: Array<{ title: string; bullets: string[] }> = [];
  let current: { title: string; bullets: string[] } | null = null;

  for (const raw of body.split('\n')) {
    const line = raw.trim();
    const heading = line.match(/^#{2,5}\s+(.+)$/);
    if (heading) {
      if (current && current.bullets.length > 0) topics.push(current);
      current = { title: stripMarkup(heading[1]), bullets: [] };
      continue;
    }
    if (!current) continue;
    const bullet = line.replace(/^[-*+]\s*/, '');
    const cleaned = stripMarkup(bullet);
    if (cleaned.length >= 6 && cleaned.length <= 120) {
      current.bullets.push(cleaned);
    }
  }
  if (current && current.bullets.length > 0) topics.push(current);

  if (topics.length >= 2) return topics.slice(0, 6);

  const lines = extractLines(body);
  const sents = splitSentences(body);
  const bullets = lines.length >= 2 ? lines : sents;
  const chunk = Math.max(2, Math.ceil(bullets.length / 3));
  const fallback: Array<{ title: string; bullets: string[] }> = [];
  for (let i = 0; i < bullets.length; i += chunk) {
    const slice = bullets.slice(i, i + chunk);
    if (slice.length === 0) continue;
    fallback.push({
      title: fallback.length === 0 ? '核心内容' : `补充要点 ${fallback.length + 1}`,
      bullets: slice.slice(0, 4),
    });
    if (fallback.length >= 3) break;
  }
  return fallback.length > 0 ? fallback : [{ title: '核心内容', bullets: bullets.slice(0, 4) }];
}

function extractViewpoints(body: string): string[] {
  const sents = splitSentences(body);
  const scored = sents
    .map((s) => {
      let score = 0;
      if (/[是为乃即]|认为|说明|表示|可知|因此|所以/.test(s)) score += 2;
      if (/星|宫|化|格|命盘|斗数/.test(s)) score += 1;
      if (s.length >= 20 && s.length <= 100) score += 1;
      return { s, score };
    })
    .sort((a, b) => b.score - a.score);

  const picked: string[] = [];
  for (const { s } of scored) {
    if (picked.includes(s)) continue;
    picked.push(s);
    if (picked.length >= 5) break;
  }
  if (picked.length < 3) {
    for (const line of extractLines(body)) {
      if (picked.includes(line)) continue;
      picked.push(line);
      if (picked.length >= 5) break;
    }
  }
  if (picked.length === 0) {
    return ['本章内容需结合命盘整体结构理解，不宜孤立断语。'];
  }
  return picked.slice(0, 5);
}

function extractQuotes(body: string): string[] {
  const quotes: string[] = [];
  const bracket = body.match(/「[^」]{8,120}」/g) ?? [];
  for (const q of bracket) {
    quotes.push(q.replace(/^「|」$/g, ''));
  }
  for (const line of body.split('\n')) {
    const cleaned = stripMarkup(line);
    const guren = cleaned.match(/古人曰[：:]\s*(.+)/);
    if (guren?.[1] && guren[1].length >= 8) quotes.push(guren[1].trim());
    if (/^>/.test(line)) {
      quotes.push(stripMarkup(line.replace(/^>\s*/, '')));
    }
  }
  if (quotes.length < 2) {
    for (const s of splitSentences(body)) {
      if (/相传|记载|全书|斗数|命理|曰/.test(s) && s.length >= 12) {
        quotes.push(s);
      }
      if (quotes.length >= 4) break;
    }
  }
  return [...new Set(quotes)].slice(0, 4);
}

function extractTerms(body: string): Array<{ term: string; desc: string }> {
  const found = new Map<string, string>();
  for (const star of STAR_SET) {
    if (body.includes(star)) {
      found.set(star, '紫微斗数星曜，需结合宫位与四化综合判断。');
    }
  }
  for (const palace of PALACE_NAMES) {
    if (body.includes(palace)) {
      found.set(palace, '命盘十二宫之一，反映人生相应领域。');
    }
  }
  const patterns = [
    [/四化/g, '化禄、化权、化科、化忌，星曜变化的关键机制。'],
    [/三方四正/g, '本宫、对宫、三合宫的整体结构。'],
    [/庙旺/g, '星曜亮度状态，影响吉凶力度。'],
    [/格局/g, '星曜组合形成的特殊结构。'],
    [/飞星/g, '四化飞布与宫位联动的技法。'],
  ] as const;
  for (const [re, desc] of patterns) {
    if (re.test(body)) found.set(re.source.replace(/\\g$/, ''), desc);
  }
  return [...found.entries()].slice(0, 8).map(([term, desc]) => ({ term, desc }));
}

function buildConclusion(title: string, body: string): string {
  const sents = splitSentences(body);
  const tail = sents.slice(-2).join('');
  const base =
    tail.length >= 20
      ? tail
      : `本章围绕「${title}」展开论述，强调理论与命盘实务的结合。`;
  return `${base}\n\n**启示**：① 阅读时需对照命盘实例验证；② 星情与宫位宜整体观察；③ 不同典籍表述可互补，避免断章取义。`;
}

function buildQuestions(title: string, topics: string[]): string[] {
  const t = topics[0] ?? title;
  return [
    `如何将「${title}」中的要点应用到实际排盘与断语中？`,
    `本章内容与三方四正、四化飞星的关系是什么？`,
    `若仅依据「${t}」单点断语，可能产生哪些偏差？`,
    `不同流派对本章主题的理解差异体现在哪里？`,
  ].slice(0, 4);
}

export function generateStructuredNote(params: {
  chapterIndex: number;
  chapterTitle: string;
  chapterBody: string;
  generatedTime: string;
  modelName: string;
  /** 全书笔记内嵌章节时不重复元数据 */
  embedded?: boolean;
}): string {
  const { chapterIndex, chapterTitle, chapterBody, generatedTime, modelName, embedded } = params;
  const body = chapterBody.trim();
  const overview = pickOverview(body);
  const topics = extractSubTopics(body);
  const viewpoints = extractViewpoints(body);
  const quotes = extractQuotes(body);
  const terms = extractTerms(body);
  const conclusion = buildConclusion(chapterTitle, body);
  const questions = buildQuestions(chapterTitle, topics.map((t) => t.title));

  const keyContent = topics
    .map(
      (t, i) =>
        `${i + 1}. ${t.title}\n${t.bullets.map((b) => `   - ${b}`).join('\n')}`
    )
    .join('\n');

  const viewpointsMd = viewpoints.map((v, i) => `${i + 1}. ${v}`).join('\n');
  const quotesMd =
    quotes.length > 0
      ? quotes.map((q) => `> ${q}`).join('\n')
      : '> （本章无显著可直接引用的原文短句，建议对照原书阅读。）';
  const termsMd =
    terms.length > 0
      ? terms.map((t) => `- ${t.term}: ${t.desc}`).join('\n')
      : '- 紫微斗数: 以星曜、宫位、四化推演命运的术数体系。';
  const questionsMd = questions.map((q, i) => `${i + 1}. ${q}`).join('\n');

  const meta = embedded
    ? ''
    : `*generated_time*: ${generatedTime}
*generated_by*: ${modelName}

`;

  return `# [第${chapterIndex}章] ${chapterTitle}

${meta}## 章节概述
${overview}

## 关键内容
${keyContent}

## 主要观点
${viewpointsMd}

## 结论与启示
${conclusion}

## 思考问题
${questionsMd}

## 重要引用
${quotesMd}

## 关键术语
${termsMd}
`;
}

export function generateStructuredBookNote(params: {
  bookTitle: string;
  chapters: Array<{ index: number; title: string; body: string; charCount: number }>;
  generatedTime: string;
  modelName: string;
}): string {
  const { bookTitle, chapters, generatedTime, modelName } = params;
  const toc = chapters
    .map((c) => `${c.index}. [第${c.index}章] ${c.title}（${c.charCount} 字）`)
    .join('\n');

  const overviewSents = chapters
    .slice(0, 3)
    .map((c) => pickOverview(c.body))
    .filter(Boolean)
    .slice(0, 2);

  const header = `# 《${bookTitle}》读书笔记

*generated_time*: ${generatedTime}
*generated_by*: ${modelName}

## 全书概述

${overviewSents.join(' ') || '本书为紫微斗数典籍，按大章整理笔记。'}

## 章节目录

${toc}

---

`;

  const body = chapters
    .map((ch) =>
      generateStructuredNote({
        chapterIndex: ch.index,
        chapterTitle: ch.title,
        chapterBody: ch.body,
        generatedTime,
        modelName,
        embedded: true,
      })
    )
    .join('\n---\n\n');

  return header + body;
}
