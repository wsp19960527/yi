import { Star, StarProperties } from '../../types/Star';
import { starDatabase } from './database';

/** 星曜数据分析器 */
export class StarAnalyzer {

  /** 统计星曜类型分布 */
  static analyzeTypeDistribution(): Map<string, number> {
    const distribution = new Map<string, number>();
    const stars = starDatabase.getAllStars();

    stars.forEach(star => {
      const count = distribution.get(star.type) || 0;
      distribution.set(star.type, count + 1);
    });

    return distribution;
  }

  /** 分析五行属性分布 */
  static analyzeWuxingDistribution(): Map<string, number> {
    const distribution = new Map<string, number>();
    const stars = starDatabase.getAllStars();

    stars.forEach(star => {
      if (star.properties?.wuxing) {
        const wuxing = star.properties.wuxing;
        const count = distribution.get(wuxing) || 0;
        distribution.set(wuxing, count + 1);
      }
    });

    return distribution;
  }

  /** 分析阴阳属性分布 */
  static analyzeYinyangDistribution(): Map<string, number> {
    const distribution = new Map<string, number>();
    const stars = starDatabase.getAllStars();

    stars.forEach(star => {
      if (star.properties?.yinyang) {
        const yinyang = star.properties.yinyang;
        const count = distribution.get(yinyang) || 0;
        distribution.set(yinyang, count + 1);
      }
    });

    return distribution;
  }

  /** 查找具有特定性质的星曜 */
  static findStarsByProperty(
    property: keyof StarProperties,
    value: string
  ): Star[] {
    const stars = starDatabase.getAllStars();
    return stars.filter(star => {
      const propValue = star.properties?.[property as keyof StarProperties];
      if (Array.isArray(propValue)) {
        return (propValue as string[]).includes(value);
      } else if (typeof propValue === 'string') {
        return (propValue as string).includes(value);
      }
      return false;
    });
  }

  /** 分析星曜功能分类 */
  static analyzeFunctionCategories(): Map<string, number> {
    const categories = new Map<string, number>();
    const stars = starDatabase.getAllStars();

    stars.forEach(star => {
      if (star.properties?.function) {
        const func = star.properties.function;
        const count = categories.get(func) || 0;
        categories.set(func, count + 1);
      }
    });

    return categories;
  }

  /** 生成星曜性质统计报告 */
  static generateAnalysisReport(): string {
    const stars = starDatabase.getAllStars();
    const typeDistribution = this.analyzeTypeDistribution();
    const wuxingDistribution = this.analyzeWuxingDistribution();
    const yinyangDistribution = this.analyzeYinyangDistribution();
    const functionCategories = this.analyzeFunctionCategories();

    let report = `# 星曜性质分析报告
\n`;
    report += `## 总体统计\n`;
    report += `- 总星曜数量: ${stars.length}\n`;
    report += `- 有性质描述的星曜: ${stars.filter(s => s.properties).length}\n\n`;

    report += `## 星曜类型分布\n`;
    typeDistribution.forEach((count, type) => {
      report += `- ${type}: ${count} 个\n`;
    });
    report += '\n';

    report += `## 五行属性分布\n`;
    wuxingDistribution.forEach((count, wuxing) => {
      report += `- ${wuxing}: ${count} 个\n`;
    });
    report += '\n';

    report += `## 阴阳属性分布\n`;
    yinyangDistribution.forEach((count, yinyang) => {
      report += `- ${yinyang}: ${count} 个\n`;
    });
    report += '\n';

    report += `## 功能分类统计\n`;
    functionCategories.forEach((count, func) => {
      report += `- ${func}: ${count} 个\n`;
    });
    report += '\n';

    // 分析常见特质
    report += `## 常见特质分析\n`;
    const commonTraits = this.analyzeCommonTraits();
    commonTraits.forEach((count, trait) => {
      report += `- ${trait}: ${count} 次出现\n`;
    });

    return report;
  }

  /** 分析常见特质 */
  private static analyzeCommonTraits(): Map<string, number> {
    const traits = new Map<string, number>();
    const stars = starDatabase.getAllStars();

    const allTraits: string[] = [];

    stars.forEach(star => {
      if (star.properties) {
        // 收集所有特质
        if (star.properties.advantages) {
          allTraits.push(...star.properties.advantages);
        }
        if (star.properties.disadvantages) {
          allTraits.push(...star.properties.disadvantages);
        }
        if (star.properties.personality) {
          allTraits.push(...star.properties.personality);
        }
      }
    });

    // 统计特质出现次数
    allTraits.forEach(trait => {
      const count = traits.get(trait) || 0;
      traits.set(trait, count + 1);
    });

    // 只保留出现次数较多的特质
    const filteredTraits = new Map<string, number>();
    traits.forEach((count, trait) => {
      if (count > 1) {
        filteredTraits.set(trait, count);
      }
    });

    return filteredTraits;
  }

  /** 导出详细分析数据 */
  static exportDetailedAnalysis(): any {
    const stars = starDatabase.getAllStars();

    return {
      timestamp: new Date().toISOString(),
      totalStars: stars.length,
      starsWithProperties: stars.filter(s => s.properties).length,
      typeDistribution: Object.fromEntries(this.analyzeTypeDistribution()),
      wuxingDistribution: Object.fromEntries(this.analyzeWuxingDistribution()),
      yinyangDistribution: Object.fromEntries(this.analyzeYinyangDistribution()),
      functionCategories: Object.fromEntries(this.analyzeFunctionCategories()),
      commonTraits: Object.fromEntries(this.analyzeCommonTraits()),
      stars: stars.map(star => ({
        name: star.name,
        type: star.type,
        properties: star.properties
      }))
    };
  }
}
