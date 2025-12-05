#!/usr/bin/env node
/**
 * pdf2word.js
 * 简单的 PDF -> DOCX 转换工具（支持 text 模式与 ocr 模式）
 *
 * 用法：
 *  node pdf2word.js input.pdf [output.docx] [mode]
 *  mode: 'text' (默认) 或 'ocr'
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'node:url';
import { PDFParse as pdf } from 'pdf-parse'; // pdf-parse (PDF 解析)
import { Document, Packer, Paragraph, TextRun, ImageRun } from 'docx'; // docx (生成 Word)
import pdf2md from '@opendocsg/pdf2md'

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const fsp = fs.promises;
/**
 * 找到packages/ziweidoushu/src/book目录下的所有pdf文件，如果有子目录 需要递归查找 找到文件后将文件转化为markdown文件
 */
export async function convertBookPdfToMarkdown() {
  const bookDir = path.join(__dirname, '../../ziweidoushu/src/book');
  const pdfFiles = await findPdfFiles(bookDir);
  console.log('找到的pdf文件:', pdfFiles);
  for (const pdfFile of pdfFiles) {
    const baseName = path.basename(pdfFile, '.pdf');
    const outputPath = path.join(bookDir, `${baseName}.md`);

    console.log(`转换: ${pdfFile} -> ${outputPath}`);
    await pdfToMarkdown(pdfFile, outputPath);
  }
}

/**
 * 递归查找目录下的所有pdf文件
 * @param dir 目录路径
 * @returns pdf文件路径数组
 */
export async function findPdfFiles(dir) {
  const files = await fsp.readdir(dir);
  let pdfFiles = [];

  for (const file of files) {
    const filePath = path.join(dir, file);
    const stat = await fsp.stat(filePath);

    if (stat.isDirectory()) {
      // 递归查找子目录
      pdfFiles = pdfFiles.concat(await findPdfFiles(filePath));
    } else if (file.toLowerCase().endsWith('.pdf')) {
      pdfFiles.push(filePath);
    }
  }

  return pdfFiles;
}

async function pdfToMarkdown(pdfPath, outputPath) {
  console.log(`${pdfPath}文件开始转换`);
  try {
    const pdfBuffer = await fs.promises.readFile(pdfPath);
    const text = await pdf2md(pdfBuffer); // 一定要 await
    await fs.promises.writeFile(outputPath, text, 'utf8');
    console.log('转换完成:', outputPath);
  } catch (error) {
    console.error(`转换失败 ${pdfPath}:`, error.message);
  }
}

convertBookPdfToMarkdown().catch(console.error);
