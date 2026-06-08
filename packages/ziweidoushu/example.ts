/**
 * ziweidoushu 使用示例
 * 
 * 演示如何使用紫微斗数排盘库生成命盘
 */

import { computeChart } from './src/index';

// 示例1：基本排盘
function example1() {
  console.log('=== 示例1：基本排盘 ===\n');
  
  const birth = {
    date: new Date('1990-06-15T08:30:00Z'), // 阳历出生日期
    gender: '男' as const
  };
  
  const chart = computeChart(birth);
  
  console.log('命盘基本信息：');
  console.log(`- 性别：${chart.gender}`);
  console.log(`- 阳历：${chart.solarDate}`);
  console.log(`- 农历：${chart.lunarDate.year}年${chart.lunarDate.month}月${chart.lunarDate.day}日`);
  console.log(`- 年柱：${chart.yearStemBranch.stem}${chart.yearStemBranch.branch}`);
  console.log(`- 生肖：${chart.zodiac}`);
  console.log(`- 星座：${chart.sign}`);
  console.log(`- 五行局：${chart.fiveElementsName}`);
  console.log(`- 命主：${chart.soul}`);
  console.log(`- 身主：${chart.body}`);
  
  console.log('\n命宫信息：');
  const mingPalace = chart.palaces.find(p => p.isSoulPalace);
  if (mingPalace) {
    console.log(`- 宫位：${mingPalace.name}`);
    console.log(`- 干支：${mingPalace.stem}${mingPalace.branch}`);
    console.log(`- 主星：${mingPalace.majorStars.map(s => s.name).join(', ') || '无'}`);
    console.log(`- 辅星：${mingPalace.minorStars.map(s => s.name).join(', ') || '无'}`);
    console.log(`- 长生：${mingPalace.changsheng12}`);
    if (mingPalace.decadal) {
      console.log(`- 大限：${mingPalace.decadal.range[0]}-${mingPalace.decadal.range[1]}岁`);
    }
  }
  
  console.log('\n所有宫位主星分布：');
  chart.palaces.forEach(palace => {
    const stars = palace.majorStars.map(s => s.name).join(', ') || '空宫';
    console.log(`- ${palace.name}：${stars}`);
  });
}

// 示例2：查看大限
function example2() {
  console.log('\n=== 示例2：大限信息 ===\n');
  
  const birth = {
    date: new Date('1995-03-20T14:00:00Z'),
    gender: '女' as const
  };
  
  const chart = computeChart(birth);
  
  console.log('大限分布：');
  chart.palaces.forEach(palace => {
    if (palace.decadal) {
      console.log(`- ${palace.name}：${palace.decadal.range[0]}-${palace.decadal.range[1]}岁 (${palace.decadal.stem}${palace.decadal.branch})`);
    }
  });
  
  console.log('\n命宫大限详情：');
  const mingPalace = chart.palaces.find(p => p.isSoulPalace);
  if (mingPalace?.decadal) {
    console.log(`- 起始年龄：${mingPalace.decadal.range[0]}岁`);
    console.log(`- 结束年龄：${mingPalace.decadal.range[1]}岁`);
    console.log(`- 天干：${mingPalace.decadal.stem}`);
    console.log(`- 地支：${mingPalace.decadal.branch}`);
    console.log(`- 包含年龄：${mingPalace.ages.join(', ')}`);
  }
}

// 示例3：查看星曜亮度
function example3() {
  console.log('\n=== 示例3：星曜亮度 ===\n');
  
  const birth = {
    date: new Date('1988-08-08T12:00:00Z'),
    gender: '男' as const
  };
  
  const chart = computeChart(birth);
  
  console.log('各宫主星及亮度：');
  chart.palaces.forEach(palace => {
    palace.majorStars.forEach(star => {
      if (star.brightness) {
        const brightnessMap: Record<string, string> = {
          'miao': '庙',
          'wang': '旺',
          'li': '利',
          'xian': '陷',
          'ji': '忌'
        };
        console.log(`- ${palace.name} ${star.name}：${brightnessMap[star.brightness]}`);
      }
    });
  });
  
  console.log('\n带四化的星曜：');
  chart.palaces.forEach(palace => {
    [...palace.majorStars, ...palace.minorStars].forEach(star => {
      if (star.mutagen) {
        const mutagenMap: Record<string, string> = {
          'lu': '化禄',
          'quan': '化权',
          'ke': '化科',
          'ji': '化忌'
        };
        console.log(`- ${palace.name} ${star.name}${mutagenMap[star.mutagen]}`);
      }
    });
  });
}

// 运行示例
example1();
example2();
example3();

export { example1, example2, example3 };
