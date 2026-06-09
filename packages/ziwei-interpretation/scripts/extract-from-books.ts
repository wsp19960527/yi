/**
 * 从 packages/ziweidoushu/src/book/紫薇-md 提取知识片段与命例，
 * 生成 packages/ziwei-interpretation/src/knowledge/generated/*.json
 *
 * 运行: pnpm --filter @ziweidoushu/interpretation extract:books
 */
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { INTERPRETATION_STARS } from '../src/knowledge/star-catalog.ts';

const __dirname = dirname(fileURLToPath(import.meta.url));
const BOOK_DIR = resolve(__dirname, '../../ziweidoushu/src/book/紫薇-md');
const OUT_DIR = resolve(__dirname, '../src/knowledge/generated');

interface BookSnippet {
  id: string;
  book: string;
  category: 'pattern' | 'star' | 'palace' | 'topic' | 'rule';
  title: string;
  text: string;
  keywords: string[];
}

interface BookCaseCandidate {
  id: string;
  book: string;
  title: string;
  birthText: string;
  gender?: '男' | '女';
  fiveElements?: string;
  solarDate?: string;
  lunarDate?: string;
  narrative: string;
  keywords: string[];
  patternMentions: string[];
}

const BOOK_FILES = readdirSync(BOOK_DIR).filter((f) => f.endsWith('.md'));

/** 典籍中常见格局名（不含「格」字） */
const KNOWN_PATTERN_NAMES = [
  '紫府同宫', '紫府朝垣', '府相朝垣', '机月同梁', '杀破狼', '廉贞清白', '巨机同临',
  '日月反背', '日月并明', '科权禄夹', '马头带箭', '马头带剑', '三奇嘉会', '将星得地',
  '明珠出海', '日照雷门', '雄星朝垣', '雄宿朝垣', '火贵', '贪铃朝垣', '石中隐玉',
  '阳梁昌禄', '文星拱命', '昌曲夹命', '刑囚夹忌', '英星入庙', '寿星入庙', '财官双美',
  '月朗天门', '财荫夹印', '禄马交驰', '铃昌', '众水朝东', '水泄雷门', '月生沧海',
  '丹墀桂墀', '魁钺夹命', '泛水桃花', '风流彩杖', '合禄', '石中隐玉',
];

const PATTERN_BLACKLIST = new Set([
  '此种格', '此格', '该格', '成格', '入格', '破格', '高格', '下格', '上格', '美格',
  '奇格', '贵格', '凶格', '良格', '正格', '变格', '差四格', '先天格', '自立格',
  '财源旺盛格', '去找部落格', '在这个部落格', '位比后来的先生当时的格', '刚好差四格',
  '以之前来缘位的「先天格', '不入格', '不成格', '非格', '无格', '有格', '一格',
  '格局', '性情格', '性格格', '上班格', '求财格', '生意格', '技术格', '官格',
  '天性格', '反弓忌', '煞格', '双忌交驰',
]);

const ASTRO_PATTERN_KEYWORD =
  /(?:紫微|天府|武曲|天相|廉贞|贪狼|巨门|天机|天同|天梁|太阳|太阴|七杀|破军|禄存|文昌|文曲|左辅|右弼|朝垣|同宫|同临|夹命|夹印|并明|反背|杀破狼|机月同梁|三奇|将星|明珠|雷门|雄星|雄宿|火贵|贪铃|石中隐玉|昌曲|文星|禄马|马头|铃昌|财荫)/;

function slug(s: string): string {
  return s.replace(/[^\u4e00-\u9fa5a-zA-Z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 48);
}

function stripMarkup(text: string): string {
  return text
    .replace(/<[^>]+>/g, ' ')
    .replace(/\\n/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function isValidPatternName(name: string): boolean {
  if (!name.endsWith('格')) return false;
  if (PATTERN_BLACKLIST.has(name)) return false;

  const base = name.slice(0, -1);
  if (base.length < 2 || base.length > 10) return false;
  if (/^(在|去|找|到|此|该|一|种|不|无|有|成|入|破|美|高|低|差|故|即|乃|为|是|若|如|按|凡|凡)/.test(base)) {
    return false;
  }
  if (/部落|百度|http|style|word-wrap/.test(name)) return false;

  if (KNOWN_PATTERN_NAMES.some((k) => name === `${k}格` || name.startsWith(k))) return true;
  return ASTRO_PATTERN_KEYWORD.test(name);
}

function extractPatternSnippets(book: string, content: string): BookSnippet[] {
  const snippets: BookSnippet[] = [];
  const seen = new Set<string>();
  let i = 0;

  const addSnippet = (title: string, rawText: string) => {
    const text = stripMarkup(rawText).slice(0, 200);
    if (text.length < 15 || text.includes('http')) return;
    if (!isValidPatternName(title)) return;
    const key = `${title}::${text.slice(0, 40)}`;
    if (seen.has(key)) return;
    seen.add(key);
    snippets.push({
      id: `pattern-${slug(book)}-${i++}`,
      book,
      category: 'pattern',
      title,
      text,
      keywords: [title.replace(/格$/, '')],
    });
  };

  // 1) 典籍常见格局名精确匹配（如「紫府朝垣格：……」）
  for (const name of KNOWN_PATTERN_NAMES) {
    const re = new RegExp(`${name}格?[：:，,]?[^。\\n]{10,120}。`, 'g');
    let m: RegExpExecArray | null;
    let count = 0;
    while ((m = re.exec(content)) !== null && count < 4 && i < 120) {
      addSnippet(`${name}格`, m[0]);
      count++;
    }
  }

  // 2) 书名号/引号内的格局名
  const quotedRe = /[「『《]([\u4e00-\u9fa5]{2,10}格)[」』》][^。\n]{8,100}。/g;
  let qm: RegExpExecArray | null;
  while ((qm = quotedRe.exec(content)) !== null && i < 150) {
    addSnippet(qm[1], qm[0]);
  }

  // 3) 「XXX格：」定义式
  const defRe = /([\u4e00-\u9fa5]{2,8}格)[：:][^。\n]{12,100}。/g;
  let dm: RegExpExecArray | null;
  while ((dm = defRe.exec(content)) !== null && i < 180) {
    addSnippet(dm[1], dm[0]);
  }

  return snippets;
}

function extractStarSnippets(book: string, content: string): BookSnippet[] {
  const snippets: BookSnippet[] = [];
  const seen = new Set<string>();
  const stars = [...INTERPRETATION_STARS].sort((a, b) => b.length - a.length);

  const STAR_NOISE_RE =
    /排盘|基础知|论断法|本书|目录|章节|星座|垣就在|天文学|点击|www|龙隐学|一\s*你命宫|按照紫微星进入不同地支|紫薇-md|word-wrap|style=/;
  const STAR_SENTIMENT_HINT =
    /性格|性情|庙|旺|陷|落|吉|凶|特质|星性|入命|守|化禄|化忌|主|优点|缺点/;

  const isValidStarSnippet = (star: string, text: string): boolean => {
    if (text.length < 12 || text.length > 220) return false;
    if (STAR_NOISE_RE.test(text)) return false;
    if (!text.includes(star)) return false;
    if (
      !STAR_SENTIMENT_HINT.test(text) &&
      !text.includes(`${star}星`) &&
      !text.includes(`${star}：`) &&
      !text.includes(`${star}:`)
    ) {
      return false;
    }
    return true;
  };

  const addSnippet = (star: string, rawText: string, count: number) => {
    const text = stripMarkup(rawText).slice(0, 220);
    if (!isValidStarSnippet(star, text)) return false;
    const key = `${star}::${text.slice(0, 48)}`;
    if (seen.has(key)) return false;
    seen.add(key);
    snippets.push({
      id: `star-${slug(book)}-${star}-${count}`,
      book,
      category: 'star',
      title: star,
      text,
      keywords: [star],
    });
    return true;
  };

  for (const star of stars) {
    let count = 0;

    const headRe = new RegExp(
      `(?:^|\\n)#{1,4}\\s*${star}(?:星)?[^\\n]*\\n+([^#\\n]{15,400})`,
      'g'
    );
    let hm: RegExpExecArray | null;
    while ((hm = headRe.exec(content)) !== null && count < 5) {
      const para = hm[1].split(/[\n。]/).find((p) => p.trim().length >= 12);
      if (para && addSnippet(star, `${star}：${para.trim()}。`, count)) count++;
    }

    const re = new RegExp(`${star}(?:星)?[：:，,]?[^。\\n]{8,100}。`, 'g');
    let m: RegExpExecArray | null;
    while ((m = re.exec(content)) !== null && count < 5) {
      if (addSnippet(star, m[0].trim(), count)) count++;
    }
  }

  return snippets;
}

function extractPalaceSnippets(book: string, content: string): BookSnippet[] {
  const snippets: BookSnippet[] = [];
  const palaces = ['命宫', '兄弟', '夫妻', '子女', '财帛', '疾厄', '迁移', '仆役', '官禄', '田宅', '福德', '父母'];
  let i = 0;
  for (const palace of palaces) {
    const re = new RegExp(`${palace}[宫]?[^。\\n]{10,90}。`, 'g');
    let m: RegExpExecArray | null;
    let count = 0;
    while ((m = re.exec(content)) !== null && count < 2 && i < 120) {
      snippets.push({
        id: `palace-${slug(book)}-${palace}-${count}`,
        book,
        category: 'palace',
        title: palace,
        text: m[0].trim(),
        keywords: [palace.replace(/宫$/, '')],
      });
      count++;
      i++;
    }
  }
  return snippets;
}

function extractCases(book: string, content: string): BookCaseCandidate[] {
  const cases: BookCaseCandidate[] = [];
  let idx = 0;

  // 公历：YYYY年MM月DD日[HH时mm分]
  const solarRe =
    /公历[：:]\s*(\d{4})年(\d{1,2})月(\d{1,2})日(?:(\d{1,2})时(?:(\d{1,2})分)?)?/g;
  let sm: RegExpExecArray | null;
  while ((sm = solarRe.exec(content)) !== null) {
    const iso = `${sm[1]}-${sm[2].padStart(2, '0')}-${sm[3].padStart(2, '0')}`;
    const ctx = content.slice(Math.max(0, sm.index - 200), sm.index + 500);
    cases.push(buildCase(book, idx++, `公历${iso}`, ctx, iso));
  }

  // 甲戌年三月初七日辰时
  const lunarRe = /([甲乙丙丁戊己庚辛壬癸][子丑寅卯辰巳午未申酉戌亥])年([正二三四五六七八九十冬腊]|闰?[正二三四五六七八九十]|十[一二])月([初十廿三]*[一二三四五六七八九十]+)日([子丑寅卯辰巳午未申酉戌亥])时/g;
  let lm: RegExpExecArray | null;
  while ((lm = lunarRe.exec(content)) !== null) {
    const ctx = content.slice(Math.max(0, lm.index - 100), lm.index + 500);
    cases.push(
      buildCase(
        book,
        idx++,
        `${lm[1]}年${lm[2]}月${lm[3]}日${lm[4]}时`,
        ctx,
        undefined,
        `${lm[1]}年${lm[2]}月${lm[3]}日${lm[4]}时`
      )
    );
  }

  // 命例 + 干支年
  const caseRe = /命例[一二三四五六七八\d]*[^\n]{0,40}([甲乙丙丁戊己庚辛壬癸][子丑寅卯辰巳午未申酉戌亥])年/g;
  let cm: RegExpExecArray | null;
  while ((cm = caseRe.exec(content)) !== null) {
    const ctx = content.slice(cm.index, cm.index + 800);
    cases.push(buildCase(book, idx++, cm[0].slice(0, 40), ctx, undefined, cm[1] + '年'));
  }

  // 批命范例
  const piRe = /批命范例[：:—\-]*([^\n]+)/g;
  let pm: RegExpExecArray | null;
  while ((pm = piRe.exec(content)) !== null) {
    const ctx = content.slice(pm.index, pm.index + 1200);
    cases.push(buildCase(book, idx++, pm[1].trim(), ctx));
  }

  return dedupeCases(cases);
}

function buildCase(
  book: string,
  idx: number,
  title: string,
  ctx: string,
  solarDate?: string,
  lunarDate?: string
): BookCaseCandidate {
  const gender = /阳男|男命|将军|上将|吴佩孚/.test(ctx)
    ? '男'
    : /阳女|阴女|女命|小姐/.test(ctx)
      ? '女'
      : /阴男/.test(ctx)
        ? '男'
        : undefined;
  const fiveMatch = ctx.match(/([水木金火土][二三四五六]局)/);
  const patternMentions = [...ctx.matchAll(/[「『《]?([\u4e00-\u9fa5]{2,10}格)[」』》]?/g)]
    .map((x) => x[1])
    .filter(isValidPatternName)
    .slice(0, 8);
  const keywords = [...ctx.matchAll(/(紫微|天府|武曲|贪狼|杀破狼|天同|天梁|太阳|太阴|廉贞|破军|七杀|天机|巨门|天相)/g)]
    .map((x) => x[1])
    .slice(0, 10);

  return {
    id: `${slug(book)}-case-${idx}`,
    book,
    title,
    birthText: lunarDate || solarDate || title,
    gender,
    fiveElements: fiveMatch?.[1],
    solarDate,
    lunarDate,
    narrative: ctx.replace(/\s+/g, ' ').slice(0, 400),
    keywords: [...new Set(keywords)],
    patternMentions: [...new Set(patternMentions)],
  };
}

function dedupeCases(cases: BookCaseCandidate[]): BookCaseCandidate[] {
  const seen = new Set<string>();
  return cases.filter((c) => {
    const key = `${c.birthText}-${c.gender ?? ''}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

function main() {
  mkdirSync(OUT_DIR, { recursive: true });

  const allSnippets: BookSnippet[] = [];
  const allCases: BookCaseCandidate[] = [];

  for (const file of BOOK_FILES) {
    const book = file.replace(/\.md$/, '');
    const content = readFileSync(join(BOOK_DIR, file), 'utf-8');
    allSnippets.push(
      ...extractPatternSnippets(book, content),
      ...extractStarSnippets(book, content),
      ...extractPalaceSnippets(book, content)
    );
    allCases.push(...extractCases(book, content));
  }

  const sources = BOOK_FILES.map((f) => ({
    file: f,
    title: f.replace(/\.md$/, ''),
    snippetCount: allSnippets.filter((s) => s.book === f.replace(/\.md$/, '')).length,
    caseCount: allCases.filter((c) => c.book === f.replace(/\.md$/, '')).length,
  }));

  writeFileSync(join(OUT_DIR, 'book-sources.json'), JSON.stringify(sources, null, 2));
  writeFileSync(join(OUT_DIR, 'snippets.json'), JSON.stringify(allSnippets, null, 2));
  writeFileSync(join(OUT_DIR, 'cases-candidates.json'), JSON.stringify(allCases, null, 2));

  console.log(`Processed ${BOOK_FILES.length} books`);
  const patternCount = allSnippets.filter((s) => s.category === 'pattern').length;
  console.log(`Snippets: ${allSnippets.length} (pattern: ${patternCount}), Case candidates: ${allCases.length}`);
  console.log(`Output: ${OUT_DIR}`);
}

main();
