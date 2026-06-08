# ziweidoushu - 紫微斗数排盘库

一个基于 TypeScript 的紫微斗数命理计算库，支持完整的命盘排布。

## 功能特性

- ✅ 完整的14主星排布（紫微星系、天府星系）
- ✅ 完整的14辅星排布（六吉星、六煞星、禄存、天马）
- ✅ 杂曜排布（红鸾、天喜、天姚、天刑、天才、天寿等）
- ✅ 长生十二神排布
- ✅ 博士十二神排布
- ✅ 大限、小限计算
- ✅ 五行局计算
- ✅ 命主、身主计算
- ✅ 星曜亮度（庙旺利陷）
- ✅ 生年四化
- ✅ 生肖、星座信息

## 安装

```bash
pnpm install
```

## 使用示例

```typescript
import { computeChart } from '@ziweidoushu/core';

const birth = {
  date: new Date('1990-06-15T08:30:00Z'),
  gender: '男' as const
};

const chart = computeChart(birth);

// 查看命宫信息
const mingPalace = chart.palaces.find(p => p.isSoulPalace);
console.log('命宫主星：', mingPalace?.majorStars.map(s => s.name).join(', '));
console.log('大限：', mingPalace?.decadal?.range);
```

## API 文档

### computeChart(birth, options?)

计算完整命盘。

**参数：**
- `birth`: 出生信息
  - `date`: Date 对象
  - `gender`: '男' | '女'
- `options`: 可选配置
  - `fixLeap`: 是否调整闰月（默认true）

**返回值：** `Chart` 对象，包含：
- `gender`: 性别
- `solarDate`: 阳历日期
- `lunarDate`: 农历日期
- `yearStemBranch`: 年干支
- `monthStemBranch`: 月干支
- `dayStemBranch`: 日干支
- `hourStemBranch`: 时干支
- `soul`: 命主
- `body`: 身主
- `fiveElementsClass`: 五行局数值
- `fiveElementsName`: 五行局名称
- `soulIndex`: 命宫索引
- `bodyIndex`: 身宫索引
- `palaces`: 十二宫位数组
- `zodiac`: 生肖
- `sign`: 星座

### 宫位 (Palace) 结构

- `index`: 宫位索引（寅=0）
- `name`: 宫位名称
- `stem`: 天干
- `branch`: 地支
- `majorStars`: 主星数组
- `minorStars`: 辅星数组
- `adjectiveStars`: 杂曜数组
- `changsheng12`: 长生十二神
- `boshi12`: 博士十二神
- `decadal`: 大限信息
- `ages`: 小限年龄数组
- `isSoulPalace`: 是否命宫
- `isBodyPalace`: 是否身宫

### 星曜 (Star) 结构

- `name`: 星曜名称
- `type`: 类型（major/minor/adjective/lucun/tianma）
- `scope`: 作用范围
- `brightness`: 亮度（miao/wang/li/xian/ji）
- `mutagen`: 四化（lu/quan/ke/ji）

## 核心算法

### 安紫微星诀
```
六五四三二，酉午亥辰丑，
局数除日数，商数宫前走；
若见数无余，便要起虎口，
日数小于局，还直宫中守。
```

### 安命身宫诀
```
寅起正月，顺数至生月，逆数生时为命宫。
寅起正月，顺数至生月，顺数生时为身宫。
```

### 起大限
```
大限由命宫起，阳男阴女顺行；
阴男阳女逆行，每十年过一宫限。
```

## 参考资料

- 《紫微斗数全书》
- [iztro](https://github.com/SylarLong/iztro) - 参考项目

## License

MIT
