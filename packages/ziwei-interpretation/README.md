# @ziweidoushu/interpretation

紫微斗数解盘引擎：基于 `@ziweidoushu/core` 排盘结果，输出结构化、可追溯的解读断语。

> **RAG / Agent 架构规格**：见 [docs/RAG-AGENT-SPEC.md](./docs/RAG-AGENT-SPEC.md)  
> Agent HTTP 服务（规划）：[@ziweidoushu/agent-api](../ziwei-agent-api/README.md)

## 流派

- **sanhe** — 三合 / 全书系（庙旺、生年四化、三方四正）
- **feixing** — 飞星派（宫干四化、自化存在性、对宫飞入简述）
- **lingdonglai** — 令东来格局系（10 个精选格局）

## 使用

```typescript
import { computeChart } from '@ziweidoushu/core';
import { interpretChart } from '@ziweidoushu/interpretation';

const chart = computeChart({ date: new Date('1995-06-24T10:00:00'), gender: '男' });
const result = interpretChart(chart, { school: 'lingdonglai' });

console.log(result.summary);
console.log(result.patterns);
```

## 开发

```bash
pnpm --filter @ziweidoushu/interpretation extract:books   # 从典籍 MD 提取 snippets
pnpm --filter @ziweidoushu/interpretation build:rag      # RAG 语料统计
pnpm --filter @ziweidoushu/interpretation rag:eval       # RAG 召回评估（Phase 1）
pnpm --filter @ziweidoushu/interpretation test
pnpm --filter @ziweidoushu/interpretation build
```

## RAG 检索

```typescript
import { computeChart } from '@ziweidoushu/core';
import { createChartContext, retrieveBookContext } from '@ziweidoushu/interpretation';

const chart = computeChart({ date: new Date('1874-04-22T08:00:00'), gender: '男' });
const ctx = createChartContext(chart);
const hits = retrieveBookContext(ctx, { limit: 5 });
```

`src/agent/*` 为 Phase 0 原型，**已标记 deprecated**，Phase 2 迁至 `@ziweidoushu/agent-api`。
