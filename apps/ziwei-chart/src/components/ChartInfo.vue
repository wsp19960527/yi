<template>
  <div v-if="chart" class="chart-info">
    <h3 class="info-heading">命盘摘要</h3>
    <dl class="info-list">
      <div class="info-item">
        <dt>性别</dt>
        <dd>{{ chart.gender }}</dd>
      </div>
      <div class="info-item">
        <dt>阳历</dt>
        <dd>{{ chart.solarDate }}</dd>
      </div>
      <div class="info-item">
        <dt>农历</dt>
        <dd>
          {{ chart.lunarDate.year }}年{{ chart.lunarDate.month }}月{{ chart.lunarDate.day }}日
          <span v-if="chart.lunarDate.isLeap" class="tag">闰月</span>
        </dd>
      </div>
      <div class="info-item">
        <dt>生肖</dt>
        <dd>{{ chart.zodiac }}</dd>
      </div>
      <div class="info-item">
        <dt>星座</dt>
        <dd>{{ chart.sign }}</dd>
      </div>
      <div class="info-item">
        <dt>五行局</dt>
        <dd class="highlight">{{ chart.fiveElementsName }}</dd>
      </div>
      <div class="info-item">
        <dt>命宫</dt>
        <dd>{{ getSoulPalace()?.name }} ({{ getSoulPalace()?.branch }})</dd>
      </div>
      <div class="info-item">
        <dt>身宫</dt>
        <dd>{{ getBodyPalace()?.name }} ({{ getBodyPalace()?.branch }})</dd>
      </div>
    </dl>
  </div>
</template>

<script setup lang="ts">
import type { Chart, Palace } from '@ziweidoushu/core'

const props = defineProps<{ chart: Chart | null }>()

const getSoulPalace = (): Palace | undefined =>
  props.chart?.palaces.find(p => p.isSoulPalace)

const getBodyPalace = (): Palace | undefined =>
  props.chart?.palaces.find(p => p.isBodyPalace)
</script>

<style scoped>
.chart-info {
  padding: var(--space-4) var(--space-5) var(--space-5);
  border-top: 1px solid var(--color-border-subtle);
}

.info-heading {
  margin: 0 0 var(--space-3);
  font-family: var(--font-serif);
  font-size: var(--text-sm);
  font-weight: 600;
  color: var(--color-text-secondary);
}

.info-list {
  margin: 0;
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
}

.info-item {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  gap: var(--space-3);
  padding: var(--space-2) 0;
  border-bottom: 1px solid var(--color-border-subtle);
}

.info-item:last-child {
  border-bottom: none;
}

.info-item dt {
  font-size: var(--text-xs);
  color: var(--color-text-muted);
  flex-shrink: 0;
}

.info-item dd {
  margin: 0;
  font-size: var(--text-sm);
  color: var(--color-text);
  font-weight: 500;
  text-align: right;
}

.info-item dd.highlight {
  color: var(--color-primary);
  font-weight: 600;
}

.tag {
  display: inline-block;
  margin-left: 4px;
  padding: 0 5px;
  font-size: 10px;
  border-radius: 4px;
  background: var(--color-primary-muted);
  color: var(--color-primary);
  font-weight: 600;
}
</style>
