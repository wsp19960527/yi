import fs from 'fs-extra';
import path from 'path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
import { pdfToDocxText, pdfToDocxOCR } from '../index.js';

/**
 * 批量转换紫微斗数PDF书籍为Word文档
 * OCR模式转换后的文件放到packages/ziweidoushu/src/book/ocr目录
 * 文本模式转换后的文件放到packages/ziweidoushu/src/book/word目录
 * @param {string} sourceDir - 源PDF目录路径
 * @param {Object} options - 配置选项
 * @param {boolean} options.useOCR - 是否使用OCR模式（默认true）
 * @param {number} options.concurrency - 并发转换数量（默认3）
 */
async function batchConvertZiweiBooks(sourceDir, options = {}) {
  const {
    useOCR = true,
    concurrency = 3,
    ocrOutputDir = path.join(__dirname, '../../../ziweidoushu/src/book/ocr'),
    textOutputDir = path.join(__dirname, '../../../ziweidoushu/src/book/word')
  } = options;

  // 确保输出目录存在
  await fs.ensureDir(ocrOutputDir);
  await fs.ensureDir(textOutputDir);

  // 获取所有PDF文件
  const files = await fs.readdir(sourceDir);
  const pdfFiles = files.filter(file =>
    file.toLowerCase().endsWith('.pdf') &&
    !file.startsWith('.')
  );

  console.log(`找到 ${pdfFiles.length} 个PDF文件需要转换`);

  // 并发控制转换
  const promises = [];
  const running = new Set();

  for (const pdfFile of pdfFiles) {
    const inputPath = path.join(sourceDir, pdfFile);
    const baseName = path.basename(pdfFile, '.pdf');

    // 确定输出路径
    const outputDir = useOCR ? ocrOutputDir : textOutputDir;
    const outputPath = path.join(outputDir, `${baseName}.docx`);

    // 如果文件已存在，跳过
    if (await fs.pathExists(outputPath)) {
      console.log(`跳过已存在文件: ${outputPath}`);
      continue;
    }

    // 控制并发数量
    if (running.size >= concurrency) {
      await Promise.race(running);
    }

    const promise = (async () => {
      try {
        console.log(`开始转换: ${pdfFile}`);

        if (useOCR) {
          await pdfToDocxOCR(inputPath, outputPath);
          console.log(`OCR转换完成: ${pdfFile} -> ${outputPath}`);
        } else {
          await pdfToDocxText(inputPath, outputPath);
          console.log(`文本转换完成: ${pdfFile} -> ${outputPath}`);
        }

      } catch (error) {
        console.error(`转换失败 ${pdfFile}:`, error.message);
        // 删除可能生成的不完整文件
        if (await fs.pathExists(outputPath)) {
          await fs.remove(outputPath);
        }
      } finally {
        running.delete(promise);
      }
    })();

    running.add(promise);
    promises.push(promise);
  }

  // 等待所有转换完成
  await Promise.all(promises);
  console.log('所有文件转换完成！');
}

/**
 * 分别使用OCR和文本模式转换紫微斗数书籍
 * 先尝试OCR模式转换所有文件，然后对OCR失败的文件使用文本模式
 */
async function convertAllZiweiBooks() {
  const sourceDir = path.join(__dirname, '../../../ziweidoushu/src/book/紫薇');
  const ocrOutputDir = path.join(__dirname, '../../../ziweidoushu/src/book/ocr');
  const textOutputDir = path.join(__dirname, '../../../ziweidoushu/src/book/word');

  // 确保目录存在
  await fs.ensureDir(ocrOutputDir);
  await fs.ensureDir(textOutputDir);

  console.log('=== 开始OCR模式转换 ===');

  // 首先尝试OCR模式转换
  await batchConvertZiweiBooks(sourceDir, { useOCR: true });

  console.log('\n=== 检查OCR转换结果，对失败的文件使用文本模式 ===');

  // 获取源PDF文件列表
  const pdfFiles = (await fs.readdir(sourceDir))
    .filter(file => file.toLowerCase().endsWith('.pdf') && !file.startsWith('.'));

  // 检查哪些文件OCR转换失败（没有生成对应的docx文件）
  const failedFiles = [];

  for (const pdfFile of pdfFiles) {
    const baseName = path.basename(pdfFile, '.pdf');
    const ocrOutputPath = path.join(ocrOutputDir, `${baseName}.docx`);
    const textOutputPath = path.join(textOutputDir, `${baseName}.docx`);

    // 如果OCR输出文件不存在，且文本模式输出文件也不存在，说明需要重新转换
    if (!(await fs.pathExists(ocrOutputPath)) && !(await fs.pathExists(textOutputPath))) {
      failedFiles.push(pdfFile);
    }
  }

  if (failedFiles.length > 0) {
    console.log(`发现 ${failedFiles.length} 个文件OCR转换失败，尝试文本模式:`);
    console.log(failedFiles.join(', '));

    // 对失败的文件使用文本模式
    for (const pdfFile of failedFiles) {
      try {
        const inputPath = path.join(sourceDir, pdfFile);
        const baseName = path.basename(pdfFile, '.pdf');
        const outputPath = path.join(textOutputDir, `${baseName}.docx`);

        console.log(`文本模式转换: ${pdfFile}`);
        await pdfToDocxText(inputPath, outputPath);
        console.log(`文本转换完成: ${pdfFile}`);

      } catch (error) {
        console.error(`文本模式也失败 ${pdfFile}:`, error.message);
      }
    }
  } else {
    console.log('所有文件均已成功转换！');
  }

  console.log('\n=== 转换统计 ===');
  const ocrFiles = (await fs.readdir(ocrOutputDir)).filter(f => f.endsWith('.docx'));
  const textFiles = (await fs.readdir(textOutputDir)).filter(f => f.endsWith('.docx'));

  console.log(`OCR模式成功: ${ocrFiles.length} 个文件`);
  console.log(`文本模式成功: ${textFiles.length} 个文件`);
  console.log(`总文件数: ${pdfFiles.length} 个PDF`);
}

// 导出方法
export {
  batchConvertZiweiBooks,
  convertAllZiweiBooks
};

// 专门转换紫薇星河目录的函数
async function convertZiweiXingheBooks() {
  const sourceDir = path.join(__dirname, '../../../ziweidoushu/src/book/紫薇/紫薇星河');
  const ocrOutputDir = path.join(__dirname, '../../../ziweidoushu/src/book/紫薇星河/ocr');
  const textOutputDir = path.join(__dirname, '../../../ziweidoushu/src/book/紫薇星河/word');

  // 确保输出目录存在
  await fs.ensureDir(ocrOutputDir);
  await fs.ensureDir(textOutputDir);

  console.log('=== 开始转换紫薇星河目录 ===');

  // 首先尝试OCR模式转换
  await batchConvertZiweiBooks(sourceDir, {
    useOCR: true,
    concurrency: 3,
    ocrOutputDir,
    textOutputDir
  });

  console.log('\n=== 检查紫薇星河转换结果，对失败的文件使用文本模式 ===');

  // 获取源PDF文件列表
  const pdfFiles = (await fs.readdir(sourceDir))
    .filter(file => file.toLowerCase().endsWith('.pdf') && !file.startsWith('.'));

  // 检查哪些文件OCR转换失败（没有生成对应的docx文件）
  const failedFiles = [];

  for (const pdfFile of pdfFiles) {
    const baseName = path.basename(pdfFile, '.pdf');
    const ocrOutputPath = path.join(ocrOutputDir, `${baseName}.docx`);
    const textOutputPath = path.join(textOutputDir, `${baseName}.docx`);

    // 如果OCR输出文件不存在，且文本模式输出文件也不存在，说明需要重新转换
    if (!(await fs.pathExists(ocrOutputPath)) && !(await fs.pathExists(textOutputPath))) {
      failedFiles.push(pdfFile);
    }
  }

  if (failedFiles.length > 0) {
    console.log(`发现 ${failedFiles.length} 个文件OCR转换失败，尝试文本模式:`);
    console.log(failedFiles.join(', '));

    // 对失败的文件使用文本模式
    for (const pdfFile of failedFiles) {
      try {
        const inputPath = path.join(sourceDir, pdfFile);
        const baseName = path.basename(pdfFile, '.pdf');
        const outputPath = path.join(textOutputDir, `${baseName}.docx`);

        console.log(`文本模式转换: ${pdfFile}`);
        await pdfToDocxText(inputPath, outputPath);
        console.log(`文本转换完成: ${pdfFile}`);

      } catch (error) {
        console.error(`文本模式也失败 ${pdfFile}:`, error.message);
      }
    }
  } else {
    console.log('所有紫薇星河文件均已成功转换！');
  }

  console.log('\n=== 紫薇星河转换统计 ===');
  const ocrFiles = (await fs.readdir(ocrOutputDir)).filter(f => f.endsWith('.docx'));
  const textFiles = (await fs.readdir(textOutputDir)).filter(f => f.endsWith('.docx'));

  console.log(`OCR模式成功: ${ocrFiles.length} 个文件`);
  console.log(`文本模式成功: ${textFiles.length} 个文件`);
  console.log(`总文件数: ${pdfFiles.length} 个PDF`);
}

// 如果直接运行此文件，执行转换
if (import.meta.url === `file://${process.argv[1]}`) {
  // 检查命令行参数，决定转换哪个目录
  const target = process.argv[2] || 'main'; // 默认转换主目录

  if (target === 'xinghe' || target === '星河') {
    console.log('开始转换紫薇星河目录...');
    convertZiweiXingheBooks().catch(console.error);
  } else {
    console.log('开始转换主目录...');
    convertAllZiweiBooks().catch(console.error);
  }
}
