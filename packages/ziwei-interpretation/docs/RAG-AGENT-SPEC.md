# RAG 知识库与解盘 Agent 技术规格（Spec）

> 版本：0.1 · 状态：**设计评审通过，待按 spec 重构**  
> 最后更新：2026-06-08

本文档是 `@ziweidoushu/interpretation` 与 `@ziweidoushu/agent-api` 的**唯一权威规格**。  
现有 `src/rag/`、`src/agent/` 代码为 **Phase 0 探索原型**，实现须对照本 spec 迭代或重构，不得偏离未经评审的扩展。

---

## 1. 已确认的产品与技术决策

| 决策项 | 结论 |
|--------|------|
| RAG Phase 1 检索 | **仅 BM25**（不做向量 / embedding） |
| Phase 1 优先级 | **先深化 RAG 质量**，Agent/LLM 链路后置 |
| LLM 部署 | **独立包** `packages/ziwei-agent-api`（HTTP 服务，密钥不进前端） |
| 文档策略 | **先 spec 进 repo → 对照重构**（禁止无 spec 堆功能） |
| Agent 默认模式 | **默认 LLM**；API 不可用或无 Key 时 **降级 grounded** |
| 事实层 | 规则引擎输出为 Ground Truth，LLM 不得编造星曜/格局 |

---

## 2. 包边界与职责

```
┌─────────────────────────────────────────────────────────────────┐
│  apps/ziwei-chart（前端）                                        │
│  - 排盘 UI                                                       │
│  - 调用 agent-api HTTP                                           │
│  - 不持有 LLM API Key                                            │
└───────────────────────────┬─────────────────────────────────────┘
                            │ POST /v1/interpret
                            ▼
┌─────────────────────────────────────────────────────────────────┐
│  packages/ziwei-agent-api（新建）                                │
│  - Agent 编排（默认 LLM）                                        │
│  - LLM Provider（OpenAI 兼容）                                   │
│  - 调用 interpretation 作为库：规则 + RAG 工具                     │
│  - 环境变量管理 API Key                                          │
└───────────────────────────┬─────────────────────────────────────┘
                            │ workspace import
                            ▼
┌─────────────────────────────────────────────────────────────────┐
│  packages/ziwei-interpretation（本包）                           │
│  - ChartContext / 规则引擎 / 格局 / 四化 / 主题                   │
│  - RAG：语料、BM25 索引、retrieveBookContext                     │
│  - **不含** LLM 调用（Phase 1 重构时迁出 llm-provider）          │
│  - 导出纯函数 API，供 agent-api 与测试使用                        │
└───────────────────────────┬─────────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────────────┐
│  packages/ziweidoushu（core）                                    │
│  - computeChart / 排盘数据结构                                   │
└─────────────────────────────────────────────────────────────────┘
```

### 2.1 `@ziweidoushu/interpretation` 保留的公共 API

| API | 职责 | Phase |
|-----|------|-------|
| `interpretChart(chart, options)` | 规则引擎，确定性输出 | 已有 |
| `interpretPalace(chart, index, options)` | 单宫解读 | 已有 |
| `retrieveBookContext(ctx, options)` | **RAG 主入口** | Phase 1 强化 |
| `getRagCorpus()` | 调试 / 测试 | Phase 1 |
| `buildRagQuery(ctx, options)` | 查询构造（可测） | Phase 1 导出 |
| `detectPatterns`, `interpretTopic` | Agent 工具底层 | 已有 |

### 2.2 `@ziweidoushu/interpretation` 应迁出或废弃的 API（重构项）

| 现有 API | 目标 |
|----------|------|
| `interpretChartWithAgent` | 迁至 `ziwei-agent-api` |
| `resolveLlmConfig` / `llm-provider.ts` | 迁至 `ziwei-agent-api` |
| `agent/*` 目录 | 迁至 `ziwei-agent-api`（interpretation 仅保留 tools 所需的纯函数） |

### 2.3 `@ziweidoushu/agent-api`（规划，Phase 2 创建）

| 端点 | 说明 |
|------|------|
| `POST /v1/interpret` | 命盘 + 流派 + 可选追问 → 完整 Agent 结果 |
| `POST /v1/interpret/stream` | SSE 流式（Phase 3） |
| `GET /v1/health` | 健康检查 + LLM 是否可用 |
| `POST /v1/rag/retrieve` | 仅 RAG 调试（Phase 2 可选） |

默认行为：`mode` 省略或 `llm` → 调用 LLM；失败则 `grounded` 降级并返回 `agent.mode: 'grounded'`。

---

## 3. RAG 知识库规格（Phase 1 · BM25 Only）

### 3.1 语料管线

```
packages/ziweidoushu/src/book/紫薇-md/*.md
        │
        ▼  pnpm extract:books
packages/ziwei-interpretation/src/knowledge/generated/
  ├── book-sources.json
  ├── snippets.json          ← 原始片段（pattern / star / palace）
  ├── cases-candidates.json  ← 命例（测试 / few-shot，Phase 2）
  └── rag-index-meta.json    ← pnpm build:rag 统计
        │
        ▼  chunker（运行时或离线）
RagChunk[]  →  BM25 Index  →  retrieveBookContext()
```

### 3.2 RagChunk 数据模型

```typescript
interface RagChunk {
  id: string;              // 稳定 ID，与 snippet.id 一致
  book: string;            // 书名
  category: 'pattern' | 'star' | 'palace' | 'topic' | 'rule';
  title: string;           // 格局名 / 星名 / 宫名
  text: string;            // 正文（已 strip HTML，长度 12–220）
  keywords: string[];      // 提取器产出 + 人工可补
  tokens: string[];        // BM25 分词结果（命理词表 + bigram）
}
```

### 3.3 片段提取规则（extract-from-books.ts 须对齐）

**格局（pattern）**

- 白名单：40+ 常见格局名（紫府朝垣、杀破狼、机月同梁…）
- 匹配方式：① 白名单精确句 ② `「XXX格」` ③ `XXX格：定义`
- 黑名单：`此种格`、`上班格`、`部落格` 等（见脚本 `PATTERN_BLACKLIST`）
- 必须通过 `isValidPatternName()` 才入库

**星曜（star）**

- 20 主星/辅星，每书每星 ≤ 3 条
- 句子须含该星名且长度 8–100 字

**宫位（palace）**

- 12 宫名，每书每宫 ≤ 2 条

**清洗**

- 剔除：HTML、URL、OCR 噪声、`\\n` 表格残片
- 长度：12–220 字符

### 3.4 BM25 检索规格

**索引**

- 算法：BM25（`k1=1.2`, `b=0.75`）
- 分词：`ASTRO_TERMS` 整词 + 中文 2-gram
- 书目加权：`PREFERRED_BOOKS` 顺序加分（0.05 阶梯）

**Query 构成（`buildRagQuery`）**

| 来源 | 示例 |
|------|------|
| 五行局 | `水二局` |
| 命宫地支 | `命宫子` |
| 命宫主星（含借星） | `武曲、天府` |
| 三方主星（限 6） | 辅助召回 |
| 命中格局名 | `杀破狼` |
| 主题 | `夫妻宫 感情 婚姻` |
| 用户追问 | 原文 tokenize |

**输出 `RagHit`**

```typescript
interface RagHit {
  chunkId: string;
  book: string;
  category: RagChunk['category'];
  title: string;
  text: string;
  score: number;       // BM25 + boost，保留 2 位小数展示
  citation: string;    // 《书名》：摘录…
}
```

**默认参数**

- `limit`: 5
- `minScore`: 0.01（低于阈值不返回，防噪声）

### 3.5 RAG 质量深化任务（Phase 1 核心）

按优先级排序：

| # | 任务 | 验收 |
|---|------|------|
| R1 | 固化 chunk/过滤 spec 单测 | `chunker.test.ts` 覆盖非法片段 |
| R2 | 检索回归集 | 扩展 `book-cases.json`：每案 `ragExpect.keywords[]` |
| R3 | 噪声率指标 | `pattern` 类 chunk 黑名单命中率 = 0 |
| R4 | 召回率指标 | 7 个验证书籍命例 Top-5 至少命中 1 个期望词 |
| R5 | Query 分解单测 | 吴佩孚 / 杀破狼 / 主题 career 各 1 用例 |
| R6 | 统一检索入口 | `book-loader.pickBookReferences` **仅** 委托 `retrieveBookContext` |
| R7 | 离线 index 元数据 | `build:rag` 输出 chunk 数、均长、分类分布 |
| R8 | 人工 spot-check 清单 | `docs/rag-spot-check.md` 10 盘 + 期望 Top-3 描述 |

**Phase 1 明确不做**

- 向量 embedding
- Hybrid / Reranker
- 多轮对话 state

### 3.6 RAG 测试策略

```
unit:     tokenizer, chunker, bm25-scoring, buildRagQuery
regression: book-cases.json × ragExpect
integration: retrieveBookContext + 规则引擎「典籍参考」段落
metrics:  scripts/rag-eval.ts（Phase 1 末）输出 recall@5 / noise count
```

---

## 4. 解盘 Agent 规格（Phase 2 · 默认 LLM）

> Phase 1 **不实现** Agent HTTP 服务；仅完善 RAG + 规则层。  
> Agent 逻辑在 Phase 2 落于 `ziwei-agent-api`。

### 4.1 Agent 工具链（固定顺序）

```
1. interpretChart      → InterpretationResult（事实）
2. detectPatterns      → PatternHit[]
3. retrieveBookContext   → RagHit[]（limit 默认 5）
4. interpretTopic × 3    → marriage / career / health（按需）
5. synthesize            → narrative（LLM 或 grounded 降级）
```

工具须**可观测**：每步返回 `{ tool, summary }` 写入 `agent.steps`。

### 4.2 默认 LLM 与降级

```
请求 mode 默认 = 'llm'
  ├─ agent-api 有 Key 且 LLM 成功 → agent.mode = 'llm', narrative = LLM 输出
  └─ 无 Key / 超时 / 4xx/5xx       → agent.mode = 'grounded', narrative = 模板合成
```

前端**不得**传 API Key；仅传 `chart` + `school` + `userQuestion?`。

### 4.3 LLM Prompt 约束

**System**

- 基于结构化事实与典籍片段，禁止编造
- 引用须带书名
- 末尾免责声明

**User 结构**

```
## 命盘概要
## 规则引擎输出（sections）
## 格局
## RAG 典籍 [1]…[n]
## 用户追问（可选）
```

### 4.4 Agent 响应结构

```typescript
interface AgentInterpretationResult extends InterpretationResult {
  agent: {
    mode: 'llm' | 'grounded';
    steps: Array<{ tool: string; summary: string }>;
    ragHits: RagHit[];
    narrative: string;
    llmModel?: string;
    degraded?: boolean;   // true 表示 LLM 失败降级
  };
}
```

### 4.5 agent-api 环境变量

| 变量 | 说明 |
|------|------|
| `OPENAI_API_KEY` | 必填（LLM 模式） |
| `OPENAI_BASE_URL` | 可选，默认 OpenAI 兼容 |
| `ZIWEI_LLM_MODEL` | 默认 `gpt-4o-mini` |
| `PORT` | 默认 `8787` |
| `CORS_ORIGIN` | chart 开发地址 |

---

## 5. 前端集成规格（Phase 2）

| 行为 | 说明 |
|------|------|
| 默认引擎 | 「解盘 Agent」（走 agent-api） |
| 降级展示 | `agent.degraded` 时提示「LLM 不可用，已使用规则+RAG 综述」 |
| 区块 | Agent 综述 / RAG 典籍 / 执行步骤 / 规则段落 |
| 离线开发 | 环境变量 `VITE_AGENT_API_URL`，未配置时回退本地 `interpretChart` |

Phase 1 前端：**冻结** Agent 切换相关改动，仅保留规则引擎 UI。

---

## 6. 现状 vs 目标（重构对照表）

| 模块 | Phase 0 现状 | Phase 1 目标 | Phase 2 目标 |
|------|----------------|--------------|--------------|
| `src/rag/*` | BM25 原型 | 对齐 spec §3，补测试与 eval | 不变 |
| `src/agent/*` | 在 interpretation 内 | **标记 deprecated**，不扩展 | 迁至 agent-api |
| `llm-provider.ts` | interpretation 内 | deprecated | agent-api |
| `book-loader` | RAG + 关键词双轨 | 仅 RAG 单轨 | 不变 |
| `interpretChartWithAgent` | 前端可直调 | 前端改为 stub/提示 | 调 agent-api |
| `apps/ziwei-chart` | Agent 本地 async | 回退仅规则引擎 | HTTP 调 agent-api |
| `packages/ziwei-agent-api` | 不存在 | 仅 README 占位 | 完整服务 |

---

## 7. 实施路线图

### Phase 1 — RAG 质量（当前阶段，约 1–2 周）

**目标**：BM25 检索达到可产品化质量；interpretation 包无 LLM 依赖。

- [ ] 本 spec 评审合并
- [x] R1–R7 任务完成
- [ ] R8 spot-check 文档 + 人工过一遍（见 `rag-spot-check.md`）
- [x] `pnpm test` 全绿；`rag:eval` 7/7 召回通过
- [x] 标记 `src/agent/*` 为 `@deprecated`，README 指向 spec
- [x] 前端暂时 **仅规则引擎**（Revert Agent 本地调用或置灰）

**Phase 1 完成定义（DoD）**

1. 7 本书籍命例 RAG 回归全过  
2. pattern 噪声 = 0（自动化）  
3. `retrieveBookContext` 为唯一典籍检索路径  
4. 无 LLM 相关代码路径在 interpretation 的公开 API 文档中  

### Phase 2 — agent-api 服务（约 1–2 周）

- [ ] 创建 `packages/ziwei-agent-api`
- [ ] 实现 `POST /v1/interpret`，默认 LLM + grounded 降级
- [ ] 迁出 `agent/*`、`llm-provider.ts`
- [ ] chart 接 HTTP；Key 仅服务端

### Phase 3 — 体验增强

- [ ] SSE 流式
- [ ] 用户多轮追问
- [ ] Hybrid 检索（BM25 + 向量）— **新 spec 修订后做**

---

## 8. 风险与约束

| 风险 | 缓解 |
|------|------|
| BM25 语义召回不足 | Phase 1 用命理词表 + 主题 boost；Phase 3 再加向量 |
| 典籍 OCR 噪声 | 提取规则 + 单测黑名单；定期重跑 extract:books |
| LLM 幻觉 | 强制 grounded 事实前缀；降级路径始终可用 |
| 原型与 spec 漂移 | **任何 PR 须引用本 spec 章节** |

---

## 9. 参考命令

```bash
# 语料提取
pnpm --filter @ziweidoushu/interpretation extract:books

# RAG 索引统计（Phase 1）
pnpm --filter @ziweidoushu/interpretation build:rag

# 测试
pnpm --filter @ziweidoushu/interpretation test

# RAG 召回评估（7 书籍命例）
pnpm --filter @ziweidoushu/interpretation rag:eval
```

---

## 10. 变更记录

| 版本 | 日期 | 说明 |
|------|------|------|
| 0.1 | 2026-06-08 | 初版：BM25 Phase 1、agent-api 独立、默认 LLM、先 spec 后重构 |
