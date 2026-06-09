/**
 * 离线构建 RAG 语料统计，校验 BM25 索引可正常初始化
 * 运行: pnpm --filter @ziweidoushu/interpretation build:rag
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OUT_DIR = path.resolve(__dirname, '../src/knowledge/generated');

async function main() {
  const { loadBookSnippets } = await import('../src/knowledge/book-loader.ts');
  const { buildChunksFromSnippets } = await import('../src/rag/chunker.ts');
  const { initBm25Index } = await import('../src/rag/bm25-retriever.ts');

  const snippets = loadBookSnippets();
  const chunks = buildChunksFromSnippets(snippets);
  initBm25Index(chunks);

  const byCategory = chunks.reduce(
    (acc, c) => {
      acc[c.category] = (acc[c.category] ?? 0) + 1;
      return acc;
    },
    {} as Record<string, number>
  );

  const meta = {
    version: 1,
    documentCount: chunks.length,
    avgDocLength: chunks.reduce((s, c) => s + c.tokens.length, 0) / (chunks.length || 1),
    byCategory,
    builtAt: new Date().toISOString(),
  };

  fs.mkdirSync(OUT_DIR, { recursive: true });
  fs.writeFileSync(path.join(OUT_DIR, 'rag-index-meta.json'), JSON.stringify(meta, null, 2));

  console.log(`RAG corpus: ${chunks.length} chunks from ${snippets.length} snippets`);
  console.log('By category:', byCategory);
  console.log(`Meta: ${OUT_DIR}/rag-index-meta.json`);
}

main();
