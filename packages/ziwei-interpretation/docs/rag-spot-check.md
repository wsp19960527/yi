# RAG 人工 Spot-Check 清单（Phase 1 · R8）

> 配合 [`RAG-AGENT-SPEC.md`](./RAG-AGENT-SPEC.md) §3.5 R8。  
> 每盘运行 `retrieveBookContext`，检查 **Top-3** 是否与「期望主题」相关。

## 执行方式

```bash
# 待 rag-eval 脚本就绪后：
pnpm --filter @ziweidoushu/interpretation rag:eval --case wu-peifu
```

临时可用 vitest 或 REPL 调用 `retrieveBookContext(createChartContext(chart), { limit: 3 })`。

## 检查表

| ID | 命例 | 期望 Top-3 主题 | 通过 □ |
|----|------|-----------------|--------|
| 1 | 吴佩孚 · 子宫武曲天府 | 武曲/天府/财 | |
| 2 | 徐曾生命例一 · 紫府朝垣 | 武曲天相/朝垣/府相 | |
| 3 | 徐曾生命例二 · 杀破狼 | 贪狼/杀破狼/变动 | |
| 4 | 令东来 1837 · 卯宫天府 | 天府/命宫 | |
| 5 | 令东来 1983 · 田宅紫府同宫 | 紫微/天府/同宫 | |
| 6 | 邓小平 1904 · 紫府朝垣 | 紫府朝垣/廉贞 | |
| 7 | 1995-06-24 男 baseline | 与命宫主星相关 | |
| 8 | career 主题 query | 官禄/事业/财 | |
| 9 | marriage 主题 query | 夫妻/感情 | |
| 10 | health 主题 query | 疾厄/健康 | |

## 判定标准

- **通过**：Top-3 中至少 **2 条** 与期望主题明显相关，且无 HTML/URL 噪声
- **不通过**：记录 chunkId，回填到 `book-cases.json` 的 `ragExpect` 或调整 extract 规则

## 记录

| 日期 | 执行人 | 通过率 | 备注 |
|------|--------|--------|------|
| | | /10 | |
