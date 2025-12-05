#!/usr/bin/env node

import { StarPropertiesExtractor, StarAnalyzer } from '../core/star';
import { promises as fs } from 'fs';
import { join } from 'path';

/** 星曜分析命令行工具 */
async function main() {
  console.log('=== 紫微斗数星曜性质分析工具 ===\n');

  try {
    // 1. 初始化星曜数据库
    console.log('🔄 初始化星曜数据库...');
    StarPropertiesExtractor.initializeDatabase();

    // 2. 分析目录结构
    console.log('📁 分析紫薇星河目录结构...');
    StarPropertiesExtractor.analyzeDirectoryStructure();

    // 3. 生成分析报告
    console.log('📊 生成星曜性质分析报告...');
    const report = StarAnalyzer.generateAnalysisReport();

    // 4. 保存报告到文件
    const reportPath = join(process.cwd(), 'star-analysis-report.md');
    await fs.writeFile(reportPath, report, 'utf-8');
    console.log(`✅ 分析报告已保存至: ${reportPath}`);

    // 5. 导出详细分析数据
    const detailedData = StarAnalyzer.exportDetailedAnalysis();
    const dataPath = join(process.cwd(), 'star-analysis-data.json');
    await fs.writeFile(dataPath, JSON.stringify(detailedData, null, 2), 'utf-8');
    console.log(`✅ 详细数据已保存至: ${dataPath}`);

    // 6. 显示统计摘要
    console.log('\n📈 统计摘要:');
    console.log(`- 总星曜数量: ${detailedData.totalStars}`);
    console.log(`- 有性质描述的星曜: ${detailedData.starsWithProperties}`);

    console.log('\n🎉 星曜性质分析完成！');

  } catch (error) {
    console.error('❌ 分析过程中出现错误:', error);
    process.exit(1);
  }
}

// 运行主函数
if (import.meta.url === `file://${process.argv[1]}`) {
  main().catch(console.error);
}
