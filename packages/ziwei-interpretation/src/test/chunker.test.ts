import { describe, it, expect } from 'vitest';
import { snippetToChunk, buildChunksFromSnippets } from '../rag/chunker';
import {
  isCleanSnippet,
  isCleanSnippetText,
  countPatternNoiseInCorpus,
  PATTERN_NOISE_TITLE_RE,
} from '../rag/snippet-filter';
import { loadBookSnippets } from '../knowledge/book-loader';
import type { BookSnippet } from '../knowledge/book-loader';

function snippet(partial: Partial<BookSnippet> & Pick<BookSnippet, 'id' | 'text'>): BookSnippet {
  return {
    book: '测试书',
    category: 'star',
    title: '武曲',
    keywords: ['武曲'],
    ...partial,
  };
}

describe('snippet-filter（R1 / R3）', () => {
  it('拒绝 HTML / URL / 过短文本', () => {
    expect(isCleanSnippetText('<div>武曲主财</div>')).toBe(false);
    expect(isCleanSnippetText('http://example.com 武曲')).toBe(false);
    expect(isCleanSnippetText('太短')).toBe(false);
    expect(isCleanSnippetText('武曲星主财帛，性刚果断，宜从事金融相关。')).toBe(true);
  });

  it('拒绝格局 title 黑名单', () => {
    expect(
      isCleanSnippet(
        snippet({ category: 'pattern', title: '此种格', text: '此种格表示命运有变，需结合三方四正综合判断。' })
      )
    ).toBe(false);
    expect(PATTERN_NOISE_TITLE_RE.test('上班格')).toBe(true);
  });

  it('语料库 pattern 噪声率为 0（R3）', () => {
    const noise = countPatternNoiseInCorpus(loadBookSnippets());
    expect(noise).toBe(0);
  });
});

describe('chunker（R1）', () => {
  it('合法 snippet 转为 RagChunk 且含 tokens', () => {
    const chunk = snippetToChunk(
      snippet({
        text: '武曲星司财，在命宫主理财能力突出，宜金融、军警等职业。',
      })
    );
    expect(chunk).not.toBeNull();
    expect(chunk!.tokens.length).toBeGreaterThan(0);
    expect(chunk!.tokens).toContain('武曲');
  });

  it('非法 snippet 返回 null', () => {
    expect(
      snippetToChunk(snippet({ text: 'http://bad', category: 'pattern', title: '噪声格' }))
    ).toBeNull();
  });

  it('buildChunksFromSnippets 过滤后数量小于原始 snippets', () => {
    const all = loadBookSnippets();
    const chunks = buildChunksFromSnippets(all);
    expect(chunks.length).toBeGreaterThan(400);
    expect(chunks.length).toBeLessThan(all.length);
  });
});
