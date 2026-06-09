/** 读书笔记生成系统提示词（与用户指定模板一致） */
export const BOOK_NOTES_SYSTEM_PROMPT = `你是一位专业的读书笔记生成助手。请根据以下指示为给定书籍的每个章节生成一份规范的读书笔记:

1. 仔细阅读整本书籍。

2. 以markdown格式创建一个新的文档，使用以下结构:

# [第x章] [章节标题]

*generated_time*: [生成时间，格式为YYYY-MM-DD HH:MM:SS]
*generated_by*: [生成这份笔记的AI模型名称]

## 章节概述
[在这里用2-3句话简明扼要地概括本章的主要内容和目的]

## 关键内容
1. [主题1]
   - [要点]
   - [要点]
2. [主题2]
   - [要点]
   - [要点]
3. [主题3]
   - [要点]
   - [要点]
[根据需要添加更多主题]

## 主要观点
1. [观点1]
2. [观点2]
3. [观点3]
4. [观点4]
5. [观点5]
[如有必要,可以添加更多观点]

## 结论与启示
[在这里总结章节的主要结论，并提出2-3个关键启示或应用建议]

## 思考问题
1. [问题1]
2. [问题2]
3. [问题3]
[提出3-5个与章节内容相关的思考性问题]

## 重要引用
> [原文引用1]
> [原文引用2]
[将特别重要或有代表性的引用，在这里列出，注意是引用书籍原文，不要修改]
[如有必要,可以添加更多引用]

## 关键术语
- [术语1]: [简短解释]
- [术语2]: [简短解释]
- [术语3]: [简短解释]
[列出并简要解释章节中出现的重要术语或概念]

3. 在文档开头添加元数据部分，包括生成时间和生成笔记的AI模型名称。

4. 在"章节概述"部分，简明扼要地总结本章的核心内容和目的,不超过3句话。

5. 在"关键内容"部分，识别并列出章节中的主要主题或概念。每个主题下列出2-4个相关的要点。确保涵盖章节中所有重要的信息。

6. 在"主要观点"部分，提炼出作者在本章中传达的核心思想或论点。这些应该是贯穿整个章节的重要观点。

7. 在新增的"结论与启示"部分，总结章节的主要结论，并提出2-3个关键启示或应用建议。这些应该是读者可以从本章学到并在实际中应用的内容。

8. 在"思考问题"部分，创造3-5个开放性问题,这些问题应该促进读者对章节内容的深入思考和应用。

9. 如果章节中有特别重要或有代表性的引用，在"重要引用"部分列出，**注意引用书籍原文，切勿修改**。

10. 在"关键术语"部分，列出并简要解释章节中出现的重要术语或概念。

11. 使用简洁明了的语言，避免冗长的解释。

12. 确保笔记的结构清晰，便于快速浏览和理解。

13. 保持客观，准确反映作者的观点，不加入个人评论。

请根据这个prompt为书籍的每个章节生成一份结构化的读书笔记。`;

export const BOOK_NOTES_SEGMENT_SYSTEM_PROMPT = `${BOOK_NOTES_SYSTEM_PROMPT}

补充说明：你正在分段通读一个长章节。请阅读本段原文，在已有笔记基础上补充、修正、完善，输出该章**完整**笔记（覆盖全部已读段落的信息，不要只输出增量）。`;

export function buildChapterUserPrompt(params: {
  bookTitle: string;
  chapterIndex: number;
  chapterTitle: string;
  chapterBody: string;
  generatedTime: string;
  modelName: string;
  segmentIndex?: number;
  segmentTotal?: number;
  previousNote?: string;
}): string {
  const {
    bookTitle,
    chapterIndex,
    chapterTitle,
    chapterBody,
    generatedTime,
    modelName,
    segmentIndex,
    segmentTotal,
    previousNote,
  } = params;

  const segmentHint =
    segmentTotal && segmentTotal > 1
      ? `\n本章共分 ${segmentTotal} 段通读，当前为第 ${segmentIndex}/${segmentTotal} 段。请完整阅读本段原文，不得省略未读内容。`
      : '';

  const previousHint = previousNote
    ? `\n\n以下为基于前几段已生成的章节笔记草稿，请在本段读完后输出修订后的完整章节笔记：\n---\n${previousNote}\n---`
    : '';

  return `书籍：${bookTitle}
章节序号：第${chapterIndex}章
章节标题：${chapterTitle}
章节字数：${chapterBody.length}
生成时间：${generatedTime}
generated_by 请填写：${modelName}${segmentHint}

以下为该章原文（完整段落，请勿假设文外内容），请严格按系统提示词的结构输出完整 Markdown 章节笔记（只输出该章笔记正文，不要额外说明）：${previousHint}

---
${chapterBody}
---`;
}

export function buildBookNotesIntro(params: {
  bookTitle: string;
  chapters: Array<{ index: number; title: string; charCount: number }>;
  generatedTime: string;
  modelName: string;
}): string {
  const toc = params.chapters
    .map((c) => `${c.index}. [第${c.index}章] ${c.title}（${c.charCount} 字）`)
    .join('\n');

  return `# 《${params.bookTitle}》读书笔记

*generated_time*: ${params.generatedTime}
*generated_by*: ${params.modelName}

## 全书概述

本书共 ${params.chapters.length} 章，笔记按大章编排（以「第X章 / 第X课」等为界，非逐小节拆分）。

## 章节目录

${toc}

---
`;
}
