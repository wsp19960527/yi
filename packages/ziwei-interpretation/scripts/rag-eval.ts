/**
 * RAG 召回与噪声评估（Phase 1 · R4 / R7）
 * 运行: pnpm --filter @ziweidoushu/interpretation rag:eval
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const FIXTURES = path.resolve(__dirname, '../src/test/fixtures/book-cases.json');

interface RagExpect {
  keywords: string[];
  limit?: number;
  minKeywordHits?: number;
}

interface BookCase {
  id: string;
  birth: {
    calendar: 'solar' | 'lunar';
    year: number;
    month: number;
    day: number;
    hour: number;
    minute?: number;
    gender: '男' | '女';
  };
  expect: {
    patterns?: { sanhe?: string[]; lingdonglai?: string[] };
    ragExpect?: RagExpect;
  };
}

async function main() {
  const { computeChart, resolveBirthDate } = await import('@ziweidoushu/core');
  const { createChartContext } = await import('../src/context/chart-context.ts');
  const { retrieveBookContext, getRagCorpus } = await import('../src/rag/retrieve.ts');
  const { countPatternNoiseInCorpus } = await import('../src/rag/snippet-filter.ts');
  const { loadBookSnippets } = await import('../src/knowledge/book-loader.ts');

  const corpus = getRagCorpus();
  const noise = countPatternNoiseInCorpus(loadBookSnippets());
  const cases = JSON.parse(fs.readFileSync(FIXTURES, 'utf-8')) as BookCase[];

  console.log('=== RAG Eval ===');
  console.log(`Corpus chunks: ${corpus.length}`);
  console.log(`Pattern noise in snippets: ${noise} (expect 0)`);

  let passed = 0;
  let failed = 0;

  for (const caseDef of cases) {
    const ragExpect = caseDef.expect.ragExpect;
    if (!ragExpect) continue;

    const birth =
      caseDef.birth.calendar === 'solar'
        ? new Date(
            caseDef.birth.year,
            caseDef.birth.month - 1,
            caseDef.birth.day,
            caseDef.birth.hour,
            caseDef.birth.minute ?? 0,
            0
          )
        : resolveBirthDate({
            calendar: 'lunar',
            year: caseDef.birth.year,
            month: caseDef.birth.month,
            day: caseDef.birth.day,
            hour: caseDef.birth.hour,
          });

    const chart = computeChart({ date: birth, gender: caseDef.birth.gender });
    const ctx = createChartContext(chart);
    const limit = ragExpect.limit ?? 5;
    const patternNames = [
      ...(caseDef.expect.patterns?.lingdonglai ?? []),
      ...(caseDef.expect.patterns?.sanhe ?? []),
    ];

    const hits = retrieveBookContext(ctx, { patternNames, limit });
    const blob = hits.map((h) => h.text).join(' ');
    const hitCount = ragExpect.keywords.filter((kw) => blob.includes(kw)).length;
    const minHits = ragExpect.minKeywordHits ?? 1;
    const ok = hits.length > 0 && hitCount >= minHits;

    console.log(
      `${ok ? '✓' : '✗'} ${caseDef.id}: hits=${hits.length} keywordMatch=${hitCount}/${ragExpect.keywords.length}`
    );
    if (ok) passed++;
    else failed++;
  }

  console.log(`\nRecall: ${passed}/${passed + failed} cases passed`);
  if (noise > 0 || failed > 0) process.exit(1);
}

main();
