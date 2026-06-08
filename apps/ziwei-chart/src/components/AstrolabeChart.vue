<template>
  <div class="astrolabe-chart">
    <!-- 顶部信息栏 -->
    <div class="top-bar" v-if="chart">
      <span class="info-item"><span class="label">五行局：</span><span class="value">{{ chart.fiveElementsName }}</span></span>
      <span class="info-item"><span class="label">四柱：</span><span class="value">{{ chart.yearStemBranch.stem }}{{ chart.yearStemBranch.branch }} {{ chart.monthStemBranch.stem }}{{ chart.monthStemBranch.branch }} {{ chart.dayStemBranch.stem }}{{ chart.dayStemBranch.branch }} {{ chart.hourStemBranch.stem }}{{ chart.hourStemBranch.branch }}</span></span>
      <span class="info-item"><span class="label">阳历：</span><span class="value">{{ chart.solarDate }}</span></span>
      <span class="info-item"><span class="label">命宫：</span><span class="value">{{ chart.palaces[chart.soulIndex]?.branch }}</span></span>
      <span class="info-item"><span class="label">命主：</span><span class="value">{{ chart.soul }}</span></span>
      <span class="info-item"><span class="label">身主：</span><span class="value">{{ chart.body }}</span></span>
    </div>
    
    <!-- 命盘主体 - 顺时针排列 -->
    <div class="chart-container" v-if="chart">
      <!-- 第1行：巳 午 未 申 -->
      <div class="row">
        <PalaceBox 
          :palace="getPalaceByBranch('巳')"
          :is-selected="isSelected('巳')"
          :is-sanfang="isSanfangByBranch('巳')"
          :is-duigong="isDuigongByBranch('巳')"
          @click="handleClickByBranch('巳')"
        />
        <PalaceBox 
          :palace="getPalaceByBranch('午')"
          :is-selected="isSelected('午')"
          :is-sanfang="isSanfangByBranch('午')"
          :is-duigong="isDuigongByBranch('午')"
          @click="handleClickByBranch('午')"
        />
        <PalaceBox 
          :palace="getPalaceByBranch('未')"
          :is-selected="isSelected('未')"
          :is-sanfang="isSanfangByBranch('未')"
          :is-duigong="isDuigongByBranch('未')"
          @click="handleClickByBranch('未')"
        />
        <PalaceBox 
          :palace="getPalaceByBranch('申')"
          :is-selected="isSelected('申')"
          :is-sanfang="isSanfangByBranch('申')"
          :is-duigong="isDuigongByBranch('申')"
          @click="handleClickByBranch('申')"
        />
      </div>
      
      <!-- 第2行：辰 + 中间 + 酉 -->
      <div class="row middle-row">
        <PalaceBox 
          :palace="getPalaceByBranch('辰')"
          :is-selected="isSelected('辰')"
          :is-sanfang="isSanfangByBranch('辰')"
          :is-duigong="isDuigongByBranch('辰')"
          @click="handleClickByBranch('辰')"
        />
        <div class="center-area">
          <div class="center-title">基本信息</div>
          <div class="center-content">
            <div>阳历：{{ chart.solarDate }}</div>
            <div>农历：{{ chart.lunarDate.year }}年{{ chart.lunarDate.month }}月{{ chart.lunarDate.day }}日</div>
            <div>四柱：{{ chart.yearStemBranch.stem }}{{ chart.yearStemBranch.branch }} {{ chart.monthStemBranch.stem }}{{ chart.monthStemBranch.branch }} {{ chart.dayStemBranch.stem }}{{ chart.dayStemBranch.branch }} {{ chart.hourStemBranch.stem }}{{ chart.hourStemBranch.branch }}</div>
            <div>时辰：{{ chart.hourStemBranch.stem }}{{ chart.hourStemBranch.branch }}</div>
            <div>生肖：{{ chart.zodiac }}</div>
            <div>命宫：{{ chart.palaces[chart.soulIndex]?.branch }}</div>
          </div>
        </div>
        <PalaceBox 
          :palace="getPalaceByBranch('酉')"
          :is-selected="isSelected('酉')"
          :is-sanfang="isSanfangByBranch('酉')"
          :is-duigong="isDuigongByBranch('酉')"
          @click="handleClickByBranch('酉')"
        />
      </div>
      
      <!-- 第3行：卯 + 中间 + 戌 -->
      <div class="row middle-row">
        <PalaceBox 
          :palace="getPalaceByBranch('卯')"
          :is-selected="isSelected('卯')"
          :is-sanfang="isSanfangByBranch('卯')"
          :is-duigong="isDuigongByBranch('卯')"
          @click="handleClickByBranch('卯')"
        />
        <div class="center-area">
          <div class="center-title">运限信息</div>
          <div class="center-content">
            <div>命主：{{ chart.soul }}</div>
            <div>身主：{{ chart.body }}</div>
            <div>身宫：{{ chart.palaces[chart.bodyIndex]?.branch }}</div>
            <div>五行局：{{ chart.fiveElementsName }}</div>
          </div>
        </div>
        <PalaceBox 
          :palace="getPalaceByBranch('戌')"
          :is-selected="isSelected('戌')"
          :is-sanfang="isSanfangByBranch('戌')"
          :is-duigong="isDuigongByBranch('戌')"
          @click="handleClickByBranch('戌')"
        />
      </div>
      
      <!-- 第4行：寅 丑 子 亥 -->
      <div class="row">
        <PalaceBox 
          :palace="getPalaceByBranch('寅')"
          :is-selected="isSelected('寅')"
          :is-sanfang="isSanfangByBranch('寅')"
          :is-duigong="isDuigongByBranch('寅')"
          @click="handleClickByBranch('寅')"
        />
        <PalaceBox 
          :palace="getPalaceByBranch('丑')"
          :is-selected="isSelected('丑')"
          :is-sanfang="isSanfangByBranch('丑')"
          :is-duigong="isDuigongByBranch('丑')"
          @click="handleClickByBranch('丑')"
        />
        <PalaceBox 
          :palace="getPalaceByBranch('子')"
          :is-selected="isSelected('子')"
          :is-sanfang="isSanfangByBranch('子')"
          :is-duigong="isDuigongByBranch('子')"
          @click="handleClickByBranch('子')"
        />
        <PalaceBox 
          :palace="getPalaceByBranch('亥')"
          :is-selected="isSelected('亥')"
          :is-sanfang="isSanfangByBranch('亥')"
          :is-duigong="isDuigongByBranch('亥')"
          @click="handleClickByBranch('亥')"
        />
      </div>
    </div>
    
    <div v-else class="empty">
      <div class="empty-text">请输入出生信息开始排盘</div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import type { Chart, Palace, Branch } from '@ziweidoushu/core'
import PalaceBox from './PalaceBox.vue'

const props = defineProps<{ chart: Chart | null }>()
const emit = defineEmits<{ 'palace-click': [palace: Palace] }>()

const selectedPalace = ref<Palace | null>(null)

// 根据地支获取宫位
const getPalaceByBranch = (branch: Branch): Palace | undefined => {
  if (!props.chart) return undefined
  return props.chart.palaces.find(p => p.branch === branch)
}

// 是否选中
const isSelected = (branch: Branch) => {
  const palace = getPalaceByBranch(branch)
  return selectedPalace.value?.index === palace?.index
}

// 根据地支获取宫位索引
const getIndexByBranch = (branch: Branch): number => {
  const palace = getPalaceByBranch(branch)
  return palace?.index ?? -1
}

// 三方四正判断
const getSanfang = (idx: number) => ({
  ben: idx,
  sanfang: [(idx + 4) % 12, (idx + 8) % 12],
  duigong: (idx + 6) % 12
})

const isSanfangByBranch = (branch: Branch) => {
  if (!selectedPalace.value) return false
  const rel = getSanfang(selectedPalace.value.index)
  const idx = getIndexByBranch(branch)
  return rel.sanfang.includes(idx)
}

const isDuigongByBranch = (branch: Branch) => {
  if (!selectedPalace.value) return false
  const rel = getSanfang(selectedPalace.value.index)
  const idx = getIndexByBranch(branch)
  return rel.duigong === idx
}

const handleClickByBranch = (branch: Branch) => {
  const palace = getPalaceByBranch(branch)
  if (palace) {
    selectedPalace.value = selectedPalace.value?.index === palace.index ? null : palace
    emit('palace-click', palace)
  }
}
</script>

<style scoped>
.astrolabe-chart {
  position: relative;
}

/* 顶部信息栏 */
.top-bar {
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
  margin-bottom: 12px;
  padding: 10px 16px;
  background: #141414;
  border-radius: 8px;
  border: 1px solid #222;
}

.info-item {
  font-size: 13px;
}

.info-item .label {
  color: #888;
}

.info-item .value {
  color: #e0e0e0;
  font-weight: 500;
}

/* 命盘容器 */
.chart-container {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.row {
  display: flex;
  gap: 8px;
}

.row > * {
  flex: 1;
}

/* 中间行特殊布局 */
.middle-row {
  min-height: 180px;
}

.middle-row > *:first-child,
.middle-row > *:last-child {
  flex: 0 0 calc(25% - 6px);
  max-width: calc(25% - 6px);
}

.middle-row > .center-area {
  flex: 1;
}

/* 中间信息区域 */
.center-area {
  background: #141414;
  border: 1px solid #222;
  border-radius: 8px;
  padding: 16px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
}

.center-title {
  font-size: 14px;
  font-weight: 600;
  color: #e0e0e0;
  margin-bottom: 12px;
  padding-bottom: 10px;
  border-bottom: 1px solid #222;
  width: 100%;
}

.center-content {
  font-size: 12px;
  color: #888;
  line-height: 1.8;
}

.center-content div {
  margin-bottom: 2px;
}

/* 空状态 */
.empty {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 600px;
}

.empty-text {
  color: #555;
  font-size: 15px;
}

/* 响应式 */
@media (max-width: 1024px) {
  .middle-row {
    flex-direction: column;
  }
  
  .middle-row > *:first-child,
  .middle-row > *:last-child {
    flex: 1;
    max-width: none;
  }
  
  .center-area {
    order: -1;
    min-height: 120px;
  }
}

@media (max-width: 768px) {
  .row {
    flex-direction: column;
  }
}
</style>
