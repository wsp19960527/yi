import type { BookSnippet } from '../knowledge/book-loader';
import type { SchoolId, Topic } from '../types';

export interface RagChunk {
  id: string;
  book: string;
  category: BookSnippet['category'];
  title: string;
  text: string;
  keywords: string[];
  /** BM25 检索用分词结果 */
  tokens: string[];
}

export interface RagRetrievalQuery {
  text: string;
  terms: string[];
  /** 命盘命中格局名，用于检索加权 */
  patternNames?: string[];
  topic?: Topic;
  school?: SchoolId;
}

export interface RagHit {
  chunkId: string;
  book: string;
  category: RagChunk['category'];
  title: string;
  text: string;
  score: number;
  citation: string;
}

export interface RagRetrieveOptions {
  limit?: number;
  topic?: Topic;
  school?: SchoolId;
  /** 用户追问，追加到检索 query */
  userQuestion?: string;
  patternNames?: string[];
  minScore?: number;
}

export interface RagIndexMeta {
  version: number;
  documentCount: number;
  avgDocLength: number;
  builtAt: string;
}
