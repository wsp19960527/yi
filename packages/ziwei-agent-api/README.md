# @ziweidoushu/agent-api（规划）

> **状态：未实现 · 规格见** [`../ziwei-interpretation/docs/RAG-AGENT-SPEC.md`](../ziwei-interpretation/docs/RAG-AGENT-SPEC.md)

独立 HTTP 服务，负责：

- 解盘 Agent 编排（**默认 LLM**，失败降级 grounded）
- OpenAI 兼容 LLM 调用（API Key 仅存服务端）
- 调用 `@ziweidoushu/interpretation` 作为规则 + RAG 工具层

## 计划端点

| 方法 | 路径 | 说明 |
|------|------|------|
| POST | `/v1/interpret` | 命盘解读（Agent 完整结果） |
| GET | `/v1/health` | 健康检查 |

## 实施顺序

1. 完成 `@ziweidoushu/interpretation` **Phase 1 RAG 质量**（本 spec §3）
2. 在本包 scaffold + 实现 Agent（本 spec §4）
3. `apps/ziwei-chart` 改 HTTP 调用（本 spec §5）

请勿在本包创建前于 interpretation 内继续扩展 LLM/Agent 逻辑。
