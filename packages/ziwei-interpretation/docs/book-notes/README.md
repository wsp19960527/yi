# 紫微典籍读书笔记

本目录为 **一书一笔记**：每本书生成一个 Markdown 文件，内部按 **大章**（第X章 / 第X课 等）分节，而非每个 `###` 小标题单独成文。

源文件：`packages/ziweidoushu/src/book/紫薇-md`

## 生成命令

```bash
# 默认：结构化通读（按大章完整阅读正文，无需 API Key）
pnpm --filter @ziweidoushu/interpretation generate:book-notes -- --force

# LLM 通读（长章按段落分段多次阅读后合并，需 OPENAI_API_KEY）
pnpm --filter @ziweidoushu/interpretation generate:book-notes -- --llm --force

# 预览大章划分
pnpm --filter @ziweidoushu/interpretation generate:book-notes -- --dry-run

# 单书
pnpm --filter @ziweidoushu/interpretation generate:book-notes -- --book 蔡明宏 --force
```

## 目录结构

```
docs/book-notes/
├── manifest.json
├── README.md
├── 天翼术数研究中心-紫微斗数初级讲义.md
├── 蔡明宏-紫微斗数误-悟-我十八年-高清版.md
└── ...
```

## 大章识别规则

- **切分**：标题或正文中出现 `第X章`、`第X课`、`第X回`、`第X篇` 等
- **不切分**：`第X节`、`#### 紫微星` 等小节，保留在所属大章 body 内
- **长章 LLM 模式**：按段落边界分段通读（默认 28000 字/段），逐段修订完整章节笔记，**不做固定 12000 字截断**

## 与旧版差异

旧版将每个 `#`~`####` 标题拆成独立文件（如大德山人 292「章」），已废弃。重新生成时会删除 `{book-slug}/` 旧目录。
