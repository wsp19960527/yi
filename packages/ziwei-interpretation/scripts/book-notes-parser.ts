/**
 * 将典籍 MD 拆分为「大章」——按 第X章 / 第X课 等切分，而非每个 #### 标题
 */
export interface BookChapter {
  index: number;
  title: string;
  body: string;
  charCount: number;
}

const MIN_CHAPTER_CHARS = 200;

const MAJOR_CHAPTER_RE =
  /第\s*[0-9一二三四五六七八九十百千〇零两兩]+\s*(?:章|课|讲|回|篇|部)(?!\s*节)/;

function stripMarkup(text: string): string {
  return text
    .replace(/<[^>]+>/g, ' ')
    .replace(/\\n/g, '\n')
    .replace(/\s+/g, ' ')
    .trim();
}

function isNoiseHeading(title: string): boolean {
  const t = stripMarkup(title);
  return (
    t.length <= 1 ||
    /^目录$/.test(t) ||
    /^天翼术数研究中心$/.test(t) ||
    /^page\s*\d+$/i.test(t) ||
    /^☆+$/.test(t)
  );
}

/** 标题是否为「大章」（章/课/回/篇/部），排除「第X节」 */
export function isMajorChapterTitle(title: string): boolean {
  const t = stripMarkup(title);
  if (/第\s*[0-9一二三四五六七八九十百千〇零两兩]+\s*节/.test(t) && !MAJOR_CHAPTER_RE.test(t)) {
    return false;
  }
  if (MAJOR_CHAPTER_RE.test(t)) return true;
  return false;
}

/** 正文中的 plain 行是否为课时/章节分界（如「天翼术数研究中心—第五课」） */
export function isPlainChapterLine(line: string): boolean {
  const t = line.trim();
  if (!t || t.startsWith('#') || t.startsWith('-') || t.startsWith('|') || t.startsWith('<')) {
    return false;
  }
  if (/课完|章完|完结/.test(t)) return false;
  if (/[，。；：？！]/.test(t)) return false;
  if (/见第|参见第|详见第|如第|按第/.test(t)) return false;
  if ((t.match(/第\s*[0-9一二三四五六七八九十百千〇零两兩]+/g) ?? []).length > 1) {
    return false;
  }

  // 天翼讲义：仅认「研究中心—第X课」行
  if (/研究中心[—\-－]+第\s*[0-9一二三四五六七八九十]+\s*课/.test(t)) return true;

  // 独立短行章节标题（排除目录行 xxx___第八课）
  if (/_/.test(t)) return false;
  if (t.length > 40) return false;
  if (/^第\s*[0-9一二三四五六七八九十百千]+\s*(?:章|课)\s*$/.test(t)) return true;
  if (
    /^第\s*[0-9一二三四五六七八九十百千]+\s*(?:章|课)\s+\S/.test(t) &&
    t.length <= 35 &&
    !/\d{2,}\s*$/.test(t)
  ) {
    return true;
  }
  return false;
}

function pickChapterTitle(raw: string): string {
  const t = stripMarkup(raw);
  const m = t.match(MAJOR_CHAPTER_RE);
  if (m) {
    const idx = t.indexOf(m[0]);
    return t.slice(idx).trim() || t;
  }
  return t.slice(0, 80);
}

/**
 * 按大章切分全书。章内保留所有小节（### / 第X节）作为 body 内容。
 */
export function parseMajorChapters(content: string): BookChapter[] {
  const lines = content.split('\n');

  let markdownMajorCount = 0;
  for (const line of lines) {
    const h = line.match(/^(#{1,2})\s+(.+)$/);
    if (!h) continue;
    const title = stripMarkup(h[2]);
    if (isNoiseHeading(title)) continue;
    if (isMajorChapterTitle(title)) markdownMajorCount += 1;
  }
  const useMarkdownMajor = markdownMajorCount >= 3;

  const sections: Array<{ title: string; lines: string[] }> = [];
  let current: { title: string; lines: string[] } | null = null;

  const flush = () => {
    if (!current) return;
    const body = current.lines.join('\n').trim();
    if (body.length >= MIN_CHAPTER_CHARS) {
      sections.push({ title: current.title, lines: current.lines });
    }
    current = null;
  };

  for (const line of lines) {
    const heading = line.match(/^(#{1,2})\s+(.+)$/);
    if (heading) {
      const title = stripMarkup(heading[2]);
      if (isNoiseHeading(title)) {
        if (current) current.lines.push(line);
        continue;
      }
      if (useMarkdownMajor && isMajorChapterTitle(title)) {
        flush();
        current = { title: pickChapterTitle(title), lines: [] };
        continue;
      }
    } else if (!useMarkdownMajor && isPlainChapterLine(line)) {
      flush();
      current = { title: pickChapterTitle(line), lines: [] };
      continue;
    }

    if (!current) {
      current = { title: '前言与导论', lines: [] };
    }
    current.lines.push(line);
  }
  flush();

  if (sections.length === 0) {
    const body = content.trim();
    if (body.length >= MIN_CHAPTER_CHARS) {
      return [{ index: 1, title: '全书', body, charCount: body.length }];
    }
    return [];
  }

  return sections.map((s, i) => {
    const body = s.lines.join('\n').trim();
    return {
      index: i + 1,
      title: s.title,
      body,
      charCount: body.length,
    };
  });
}

/** 长章分段通读（按段落边界，不截断句子） */
export function splitChapterForReading(body: string, maxChars = 28000): string[] {
  if (body.length <= maxChars) return [body];

  const segments: string[] = [];
  let start = 0;
  while (start < body.length) {
    let end = Math.min(start + maxChars, body.length);
    if (end < body.length) {
      const slice = body.slice(start, end);
      const paraBreak = slice.lastIndexOf('\n\n');
      if (paraBreak > maxChars * 0.4) {
        end = start + paraBreak;
      }
    }
    segments.push(body.slice(start, end).trim());
    start = end;
  }
  return segments.filter((s) => s.length > 0);
}
