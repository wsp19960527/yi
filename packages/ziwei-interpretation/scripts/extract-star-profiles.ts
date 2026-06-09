/**
 * 逐书提取星情 / 宫位结构化知识
 * 运行: pnpm --filter @ziweidoushu/interpretation extract:profiles
 */
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { INTERPRETATION_STARS } from '../src/knowledge/star-catalog.ts';
import {
  PALACE_KEYS,
  type BookPalaceProfile,
  type BookStarProfile,
  type PalaceKey,
} from '../src/knowledge/profile-types.ts';

const __dirname = dirname(fileURLToPath(import.meta.url));
const BOOK_DIR = resolve(__dirname, '../../ziweidoushu/src/book/紫薇-md');
const OUT_DIR = resolve(__dirname, '../src/knowledge/generated');

const BOOK_FILES = readdirSync(BOOK_DIR).filter((f) => f.endsWith('.md'));

const PALACE_LINE_NAMES = [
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
] as const;

const PALACE_LINE_TO_KEY: Record<string, PalaceKey> = {
  命宫: '命宫',
  兄弟宫: '兄弟',
  夫妻宫: '夫妻',
  子女宫: '子女',
  财帛宫: '财帛',
  疾厄宫: '疾厄',
  迁移宫: '迁移',
  仆役宫: '仆役',
  交友宫: '仆役',
  官禄宫: '官禄',
  田宅宫: '田宅',
  福德宫: '福德',
  父母宫: '父母',
};

function slug(s: string): string {
  return s.replace(/[^\u4e00-\u9fa5a-zA-Z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 48);
}

function stripMarkup(text: string): string {
  return text
    .replace(/<[^>]+>/g, ' ')
    .replace(/\\n/g, '\n')
    .replace(/\s+/g, ' ')
    .trim();
}

function cleanLine(line: string): string {
  return stripMarkup(line.replace(/^[\s\-+*>#]+/, '').trim());
}

function splitTraits(text: string): string[] {
  return text
    .split(/[、，,；;]/)
    .map((t) => t.trim())
    .filter((t) => t.length >= 2 && t.length <= 24);
}

/** 解析「XX星入十二宫」章节块 */
function parseStarTwelvePalaceBlock(star: string, block: string): Partial<BookStarProfile> {
  const palaceApplications: Partial<Record<PalaceKey, string>> = {};
  const traits: string[] = [];
  let nature: string | undefined;

  const natureMatch = block.match(/特点[：:]\s*([^\n]+)/);
  if (natureMatch) {
    nature = cleanLine(natureMatch[1]);
    traits.push(...splitTraits(nature));
  }

  for (const lineName of PALACE_LINE_NAMES) {
    const key = PALACE_LINE_TO_KEY[lineName];
    if (!key) continue;
    const re = new RegExp(`^${lineName}[：:](.+)$`, 'm');
    const m = block.match(re);
    if (m) {
      palaceApplications[key] = cleanLine(m[1]);
    }
  }

  const passages = block
    .split('\n')
    .map(cleanLine)
    .filter((l) => l.length >= 8 && l.length <= 200 && l.includes(star))
    .slice(0, 8);

  return { nature, traits, palaceApplications, passages };
}

function extractStarTwelvePalaceSections(
  book: string,
  content: string,
  star: string
): BookStarProfile[] {
  const profiles: BookStarProfile[] = [];
  const headerRe = new RegExp(
    `^#{2,4}\\s*[\\d一二三四五六七八九十、.第节]*\\s*${star}星?入十二宫[：:]?\\s*$`,
    'gm'
  );
  let match: RegExpExecArray | null;
  let idx = 0;
  while ((match = headerRe.exec(content)) !== null) {
    const start = match.index + match[0].length;
    const rest = content.slice(start);
    const nextHeading = rest.search(/^#{1,4}\s/m);
    const block = nextHeading >= 0 ? rest.slice(0, nextHeading) : rest.slice(0, 4000);
    const parsed = parseStarTwelvePalaceBlock(star, block);
    if (
      parsed.nature ||
      Object.keys(parsed.palaceApplications ?? {}).length > 0 ||
      (parsed.passages?.length ?? 0) > 0
    ) {
      profiles.push({
        id: `profile-${slug(book)}-${star}-12-${idx++}`,
        book,
        star,
        sectionTitle: `${star}星入十二宫`,
        nature: parsed.nature,
        traits: parsed.traits ?? [],
        palaceApplications: parsed.palaceApplications ?? {},
        passages: parsed.passages ?? [],
      });
    }
  }
  return profiles;
}

/** 提取「特点：…」+ 多行星性描述 */
function extractStarNatureSections(book: string, content: string, star: string): BookStarProfile[] {
  const profiles: BookStarProfile[] = [];
  const headerRe = new RegExp(
    `^#{1,4}\\s*[^\\n]*${star}(?:星)?[^\\n]*$`,
    'gm'
  );
  let match: RegExpExecArray | null;
  let idx = 0;
  while ((match = headerRe.exec(content)) !== null) {
    if (/入十二宫/.test(match[0])) continue;
    const start = match.index + match[0].length;
    const rest = content.slice(start);
    const nextHeading = rest.search(/^#{1,4}\s/m);
    const block = nextHeading >= 0 ? rest.slice(0, nextHeading) : rest.slice(0, 1500);
    const natureMatch = block.match(/(?:特点|星性|性质|代表)[：:]\s*([^\n]+)/);
    const traits = natureMatch ? splitTraits(cleanLine(natureMatch[1])) : [];
    const passages = block
      .split('\n')
      .map(cleanLine)
      .filter((l) => l.length >= 10 && l.length <= 220 && l.includes(star))
      .slice(0, 6);
    if (!natureMatch && passages.length === 0) continue;
    profiles.push({
      id: `profile-${slug(book)}-${star}-nat-${idx++}`,
      book,
      star,
      sectionTitle: cleanLine(match[0].replace(/^#+\s*/, '')),
      nature: natureMatch ? cleanLine(natureMatch[1]) : undefined,
      traits,
      palaceApplications: {},
      passages,
    });
  }
  return profiles;
}

/** 单句星情 fallback（与旧 extract 类似但更长） */
function extractStarSentences(book: string, content: string, star: string): BookStarProfile | null {
  const NOISE = /排盘|目录|www|龙隐学|word-wrap|style=|按照紫微星进入不同地支/;
  const passages: string[] = [];
  const re = new RegExp(`${star}(?:星)?[：:，,]?[^。\\n]{12,180}。`, 'g');
  let m: RegExpExecArray | null;
  while ((m = re.exec(content)) !== null && passages.length < 12) {
    const text = cleanLine(m[0]);
    if (text.length < 15 || NOISE.test(text)) continue;
    if (/性格|性情|庙|旺|陷|星性|入命|化禄|化忌|代表|主/.test(text)) {
      passages.push(text);
    }
  }
  if (!passages.length) return null;
  return {
    id: `profile-${slug(book)}-${star}-sent`,
    book,
    star,
    sectionTitle: '语料摘录',
    traits: [],
    palaceApplications: {},
    passages: [...new Set(passages)],
  };
}

function extractStarProfilesFromBook(book: string, content: string): BookStarProfile[] {
  const byStar = new Map<string, BookStarProfile[]>();
  for (const star of INTERPRETATION_STARS) {
    const list: BookStarProfile[] = [
      ...extractStarTwelvePalaceSections(book, content, star),
      ...extractStarNatureSections(book, content, star),
    ];
    const sent = extractStarSentences(book, content, star);
    if (sent) list.push(sent);
    if (list.length) byStar.set(star, list);
  }
  return [...byStar.values()].flat();
}

/** 提取十二宫总论（如「命宫：…」列表） */
function extractPalaceOverviewSections(book: string, content: string): BookPalaceProfile[] {
  const profiles: BookPalaceProfile[] = [];
  const overviewRe =
    /(?:十二宫|宫位).{0,20}(?:看|说明|百态|含义)[\s\S]{0,80}?\n([\s\S]{200,2500}?)(?=\n#{1,3}\s|$)/g;
  let om: RegExpExecArray | null;
  let idx = 0;
  while ((om = overviewRe.exec(content)) !== null) {
    const block = om[1];
    for (const lineName of PALACE_LINE_NAMES) {
      const key = PALACE_LINE_TO_KEY[lineName];
      if (!key) continue;
      const re = new RegExp(`^${lineName}[：:](.+)$`, 'm');
      const m = block.match(re);
      if (!m) continue;
      const text = cleanLine(m[1]);
      profiles.push({
        id: `palace-profile-${slug(book)}-${key}-${idx++}`,
        book,
        palace: key,
        theme: text,
        matters: splitTraits(text),
        passages: [text],
      });
    }
  }
  return profiles;
}

function extractPalacePassages(book: string, content: string): BookPalaceProfile[] {
  const profiles: BookPalaceProfile[] = [];
  for (const key of PALACE_KEYS) {
    const lineName = key === '命宫' ? '命宫' : `${key}宫`;
    const re = new RegExp(`${lineName}[^。\\n]{10,120}。`, 'g');
    const passages: string[] = [];
    let m: RegExpExecArray | null;
    while ((m = re.exec(content)) !== null && passages.length < 8) {
      const text = cleanLine(m[0]);
      if (text.length >= 12 && !/http|排盘/.test(text)) passages.push(text);
    }
    if (!passages.length) continue;
    profiles.push({
      id: `palace-profile-${slug(book)}-${key}-pass`,
      book,
      palace: key,
      matters: [],
      passages: [...new Set(passages)],
    });
  }
  return profiles;
}

function main() {
  mkdirSync(OUT_DIR, { recursive: true });
  const allStars: BookStarProfile[] = [];
  const allPalaces: BookPalaceProfile[] = [];

  for (const file of BOOK_FILES) {
    const book = file.replace(/\.md$/, '');
    const content = readFileSync(join(BOOK_DIR, file), 'utf-8');
    allStars.push(...extractStarProfilesFromBook(book, content));
    allPalaces.push(...extractPalaceOverviewSections(book, content));
    allPalaces.push(...extractPalacePassages(book, content));
  }

  writeFileSync(
    join(OUT_DIR, 'star-profiles-by-book.json'),
    JSON.stringify(allStars, null, 2)
  );
  writeFileSync(
    join(OUT_DIR, 'palace-profiles-by-book.json'),
    JSON.stringify(allPalaces, null, 2)
  );

  const starBooks = new Set(allStars.map((p) => p.star)).size;
  const palaceBooks = new Set(allPalaces.map((p) => `${p.book}::${p.palace}`)).size;
  console.log(`Extracted star profiles: ${allStars.length} entries, ${starBooks} stars covered`);
  console.log(`Extracted palace profiles: ${allPalaces.length} entries`);
  console.log(`Output: ${OUT_DIR}`);
}

main();
