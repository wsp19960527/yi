<template>
  <div class="chart-info" v-if="chart">
    <div class="info-grid">
      <!-- 基本信息 -->
      <div class="info-section">
        <h3>基本信息</h3>
        <div class="info-row">
          <span class="label">性别：</span>
          <span class="value">{{ chart.gender }}</span>
        </div>
        <div class="info-row">
          <span class="label">阳历：</span>
          <span class="value">{{ chart.solarDate }}</span>
        </div>
        <div class="info-row">
          <span class="label">农历：</span>
          <span class="value">
            {{ chart.lunarDate.year }}年
            {{ chart.lunarDate.month }}月
            {{ chart.lunarDate.day }}日
          </span>
        </div>
        <div class="info-row">
          <span class="label">生肖：</span>
          <span class="value">{{ chart.zodiac }}</span>
        </div>
        <div class="info-row">
          <span class="label">星座：</span>
          <span class="value">{{ chart.sign }}</span>
        </div>
      </div>
      
      <!-- 四柱 -->
      <div class="info-section">
        <h3>四柱</h3>
        <div class="info-row">
          <span class="label">年柱：</span>
          <span class="value ganzhi">
            {{ chart.yearStemBranch.stem }}{{ chart.yearStemBranch.branch }}
          </span>
        </div>
        <div class="info-row">
          <span class="label">月柱：</span>
          <span class="value ganzhi">
            {{ chart.monthStemBranch.stem }}{{ chart.monthStemBranch.branch }}
          </span>
        </div>
        <div class="info-row">
          <span class="label">日柱：</span>
          <span class="value ganzhi">
            {{ chart.dayStemBranch.stem }}{{ chart.dayStemBranch.branch }}
          </span>
        </div>
        <div class="info-row">
          <span class="label">时柱：</span>
          <span class="value ganzhi">
            {{ chart.hourStemBranch.stem }}{{ chart.hourStemBranch.branch }}
          </span>
        </div>
      </div>
      
      <!-- 命盘信息 -->
      <div class="info-section">
        <h3>命盘信息</h3>
        <div class="info-row">
          <span class="label">五行局：</span>
          <span class="value highlight">{{ chart.fiveElementsName }}</span>
        </div>
        <div class="info-row">
          <span class="label">命主：</span>
          <span class="value">{{ chart.soul }}</span>
        </div>
        <div class="info-row">
          <span class="label">身主：</span>
          <span class="value">{{ chart.body }}</span>
        </div>
        <div class="info-row">
          <span class="label">命宫：</span>
          <span class="value">
            {{ getSoulPalace()?.name }} ({{ getSoulPalace()?.branch }})
          </span>
        </div>
        <div class="info-row">
          <span class="label">身宫：</span>
          <span class="value">
            {{ getBodyPalace()?.name }} ({{ getBodyPalace()?.branch }})
          </span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { Chart, Palace } from '@ziweidoushu/core'

const props = defineProps<{
  chart: Chart | null
}>()

// 获取命宫
const getSoulPalace = (): Palace | undefined => {
  return props.chart?.palaces.find(p => p.isSoulPalace)
}

// 获取身宫
const getBodyPalace = (): Palace | undefined => {
  return props.chart?.palaces.find(p => p.isBodyPalace)
}
</script>

<style scoped lang="scss">
.chart-info {
  background: #fff;
  border-radius: 12px;
  padding: 20px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.1);
}

.info-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 24px;
}

.info-section {
  h3 {
    margin: 0 0 12px 0;
    padding-bottom: 8px;
    border-bottom: 2px solid #409eff;
    color: #303133;
    font-size: 16px;
    font-weight: 600;
  }
}

.info-row {
  display: flex;
  justify-content: space-between;
  padding: 6px 0;
  border-bottom: 1px dashed #ebeef5;
  
  &:last-child {
    border-bottom: none;
  }
}

.label {
  color: #909399;
  font-size: 14px;
}

.value {
  color: #303133;
  font-weight: 500;
  font-size: 14px;
  
  &.ganzhi {
    font-size: 16px;
    font-weight: 600;
    color: #409eff;
  }
  
  &.highlight {
    color: #e6a23c;
    font-weight: 600;
  }
}
</style>
