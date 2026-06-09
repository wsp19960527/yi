/**
 * 为 15 本紫微典籍生成读书笔记（一书一文档，按大章分节）
 *
 * 运行:
 *   pnpm --filter @ziweidoushu/interpretation generate:book-notes
 *   pnpm --filter @ziweidoushu/interpretation generate:book-notes -- --llm
 *   pnpm --filter @ziweidoushu/interpretation generate:book-notes -- --book 天翼 --dry-run
 */
import { mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { completeWithLlm, resolveLlmConfig } from '../src/agent/llm-provider.ts';
import {
  BOOK_NOTES_SEGMENT_SYSTEM_PROMPT,
  BOOK_NOTES_SYSTEM_PROMPT,
  buildBookNotesIntro,
  buildChapterUserPrompt,
} from './book-notes-prompt.ts';
import { generateStructuredBookNote } from './book-notes-fallback.ts';
import { parseMajorChapters, splitChapterForReading, type BookChapter } from './book-notes-parser.ts';

const __dirname = dirname(fileURLToPath(import.meta.url));
const BOOK_DIR = resolve(__dirname, '../../ziweidoushu/src/book/紫薇-md');
const OUT_DIR = resolve(__dirname, '../docs/book-notes');
const MANIFEST_PATH = join(OUT_DIR, 'manifest.json');

const BOOK_FILES = readdirSync(BOOK_DIR)
  .filter((f) => f.endsWith('.md'))
  .sort();

const FALLBACK_MODEL = 'structured-extractor-v1';
const READ_SEGMENT_CHARS = 28000;

interface ManifestEntry {
  bookFile: string;
  bookTitle: string;
  bookSlug: string;
  noteFile: string;
  chapterCount: number;
  totalChars: number;
  chapters: Array<{ index: number; title: string; charCount: number }>;
}

function slug(s: string): string {
  return s
    .replace(/[^\u4e00-\u9fa5a-zA-Z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 56);
}

function bookTitleFromFile(filename: string): string {
  return filename.replace(/\.md$/i, '');
}

function formatTime(d = new Date()): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
}

async function generateChapterNoteWithLlm(params: {
  bookTitle: string;
  chapter: BookChapter;
  generatedTime: string;
  modelName: string;
}): Promise<{ content: string; model: string }> {
  const { bookTitle, chapter, generatedTime, modelName } = params;
  const segments = splitChapterForReading(chapter.body, READ_SEGMENT_CHARS);
  let note = '';
  let usedModel = modelName;

  for (let i = 0; i < segments.length; i += 1) {
    const userPrompt = buildChapterUserPrompt({
      bookTitle,
      chapterIndex: chapter.index,
      chapterTitle: chapter.title,
      chapterBody: segments[i],
      generatedTime,
      modelName,
      segmentIndex: i + 1,
      segmentTotal: segments.length,
      previousNote: note || undefined,
    });

    const result = await completeWithLlm(
      [
        {
          role: 'system',
          content: segments.length > 1 ? BOOK_NOTES_SEGMENT_SYSTEM_PROMPT : BOOK_NOTES_SYSTEM_PROMPT,
        },
        { role: 'user', content: userPrompt },
      ],
      { model: modelName }
    );

    note = result.content;
    usedModel = result.model;
  }

  return { content: note, model: usedModel };
}

function parseArgs() {
  const args = process.argv.slice(2);
  const useLlm = args.includes('--llm');
  const dryRun = args.includes('--dry-run');
  const force = args.includes('--force');
  const bookFilter = args.find((a) => a.startsWith('--book='))?.split('=')[1]
    ?? (args.includes('--book') ? args[args.indexOf('--book') + 1] : undefined);
  const limitStr = args.find((a) => a.startsWith('--limit='))?.split('=')[1]
    ?? (args.includes('--limit') ? args[args.indexOf('--limit') + 1] : undefined);
  const limit = limitStr ? Number(limitStr) : undefined;
  const model = args.find((a) => a.startsWith('--model='))?.split('=')[1]
    ?? process.env.ZIWEI_LLM_MODEL
    ?? 'gpt-4o-mini';

  return { useLlm, dryRun, force, bookFilter, limit, model };
}

function removeLegacyBookDir(bookSlug: string) {
  const legacyDir = join(OUT_DIR, bookSlug);
  try {
    rmSync(legacyDir, { recursive: true, force: true });
  } catch {
    // ignore
  }
}

async function main() {
  const { useLlm, dryRun, force, bookFilter, limit, model } = parseArgs();
  const llmReady = Boolean(resolveLlmConfig({ model }));
  const mode = useLlm && llmReady ? 'llm' : 'structured';

  if (useLlm && !llmReady) {
    console.warn('[book-notes] 未配置 OPENAI_API_KEY / ZIWEI_LLM_API_KEY，回退到结构化通读模式');
  }

  mkdirSync(OUT_DIR, { recursive: true });
  const generatedTime = formatTime();
  const manifest: ManifestEntry[] = [];
  let written = 0;

  const files = bookFilter
    ? BOOK_FILES.filter((f) => f.includes(bookFilter))
    : BOOK_FILES;

  if (files.length === 0) {
    console.error(`[book-notes] 未找到匹配书籍: ${bookFilter}`);
    process.exit(1);
  }

  console.log(`[book-notes] 模式=${mode} 一书一笔记 书籍=${files.length}`);

  for (const bookFile of files) {
    const bookTitle = bookTitleFromFile(bookFile);
    const bookSlug = slug(bookTitle);
    const noteFileName = `${bookSlug}.md`;
    const outPath = join(OUT_DIR, noteFileName);
    const content = readFileSync(join(BOOK_DIR, bookFile), 'utf8');
    const chapters = parseMajorChapters(content);
    const slice = limit ? chapters.slice(0, limit) : chapters;

    console.log(`  · ${bookTitle}: ${slice.length} 大章 / ${content.length} 字`);

    if (!force && !dryRun) {
      try {
        readFileSync(outPath, 'utf8');
        manifest.push({
          bookFile,
          bookTitle,
          bookSlug,
          noteFile: noteFileName,
          chapterCount: slice.length,
          totalChars: content.length,
          chapters: slice.map((c) => ({
            index: c.index,
            title: c.title,
            charCount: c.charCount,
          })),
        });
        continue;
      } catch {
        // generate
      }
    }

    let noteContent: string;
    let generatedBy = FALLBACK_MODEL;

    if (mode === 'llm') {
      const intro = buildBookNotesIntro({
        bookTitle,
        chapters: slice,
        generatedTime,
        modelName: model,
      });
      const chapterNotes: string[] = [];

      for (const chapter of slice) {
        try {
          const llm = await generateChapterNoteWithLlm({
            bookTitle,
            chapter,
            generatedTime,
            modelName: model,
          });
          chapterNotes.push(llm.content);
          generatedBy = llm.model;
          console.log(`      第${chapter.index}章 LLM 完成 (${chapter.charCount} 字)`);
        } catch (err) {
          console.warn(`      ! 第${chapter.index}章 LLM 失败，结构化回退: ${(err as Error).message}`);
          const { generateStructuredNote } = await import('./book-notes-fallback.ts');
          chapterNotes.push(
            generateStructuredNote({
              chapterIndex: chapter.index,
              chapterTitle: chapter.title,
              chapterBody: chapter.body,
              generatedTime,
              modelName: FALLBACK_MODEL,
              embedded: true,
            })
          );
        }
      }

      noteContent = intro + chapterNotes.join('\n---\n\n');
    } else {
      noteContent = generateStructuredBookNote({
        bookTitle,
        chapters: slice,
        generatedTime,
        modelName: FALLBACK_MODEL,
      });
    }

    if (!dryRun) {
      removeLegacyBookDir(bookSlug);
      writeFileSync(outPath, noteContent, 'utf8');
      written += 1;
    }

    manifest.push({
      bookFile,
      bookTitle,
      bookSlug,
      noteFile: noteFileName,
      chapterCount: slice.length,
      totalChars: content.length,
      chapters: slice.map((c) => ({
        index: c.index,
        title: c.title,
        charCount: c.charCount,
      })),
    });
  }

  if (!dryRun) {
    let existingManifest: { books?: ManifestEntry[] } = {};
    try {
      existingManifest = JSON.parse(readFileSync(MANIFEST_PATH, 'utf8')) as { books?: ManifestEntry[] };
    } catch {
      // fresh
    }
    const mergedBooks = bookFilter
      ? [
          ...(existingManifest.books ?? []).filter((b) => !manifest.some((m) => m.bookFile === b.bookFile)),
          ...manifest,
        ]
      : manifest;

    writeFileSync(
      MANIFEST_PATH,
      JSON.stringify(
        {
          generatedAt: generatedTime,
          mode,
          layout: 'one-file-per-book',
          model: mode === 'llm' ? model : FALLBACK_MODEL,
          bookCount: mergedBooks.length,
          totalChapters: mergedBooks.reduce((n, b) => n + b.chapterCount, 0),
          books: mergedBooks.sort((a, b) => a.bookFile.localeCompare(b.bookFile, 'zh-CN')),
        },
        null,
        2
      ),
      'utf8'
    );
  }

  console.log(
    `[book-notes] 完成: ${manifest.length} 书` +
      (dryRun ? ' (dry-run)' : ` / 新写入 ${written} 份笔记`)
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
