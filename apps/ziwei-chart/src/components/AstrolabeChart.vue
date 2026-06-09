<template>
  <div class="astrolabe-chart">
    <div v-if="chart" ref="chartWrapperRef" class="chart-wrapper">
      <svg
        v-if="relationLines.length"
        class="relation-lines"
        aria-hidden="true"
      >
        <line
          v-for="(line, index) in relationLines"
          :key="index"
          :x1="line.x1"
          :y1="line.y1"
          :x2="line.x2"
          :y2="line.y2"
          :class="line.type"
        />
      </svg>

      <div class="chart-container">
      <div class="row">
        <PalaceBox
          v-for="branch in row1"
          :key="branch"
          :chart="chart"
          :palace="getPalaceByBranch(branch)"
          :is-selected="isSelected(branch)"
          :is-sanfang="isSanfangByBranch(branch)"
          :is-duigong="isDuigongByBranch(branch)"
          :flow-year-branch="props.flowYearBranch"
          :flow-year-stem="props.flowYearStem"
          @click="handleClickByBranch(branch)"
          @hover="onPalaceHover(branch)"
          @leave="onPalaceLeave"
        />
      </div>

      <div class="middle-grid">
        <PalaceBox
          class="palace-chen"
          :chart="chart"
          :palace="getPalaceByBranch('辰')"
          :is-selected="isSelected('辰')"
          :is-sanfang="isSanfangByBranch('辰')"
          :is-duigong="isDuigongByBranch('辰')"
          :flow-year-branch="props.flowYearBranch"
          :flow-year-stem="props.flowYearStem"
          @click="handleClickByBranch('辰')"
          @hover="onPalaceHover('辰')"
          @leave="onPalaceLeave"
        />
        <PalaceBox
          class="palace-you"
          :chart="chart"
          :palace="getPalaceByBranch('酉')"
          :is-selected="isSelected('酉')"
          :is-sanfang="isSanfangByBranch('酉')"
          :is-duigong="isDuigongByBranch('酉')"
          :flow-year-branch="props.flowYearBranch"
          :flow-year-stem="props.flowYearStem"
          @click="handleClickByBranch('酉')"
          @hover="onPalaceHover('酉')"
          @leave="onPalaceLeave"
        />
        <PalaceBox
          class="palace-mao"
          :chart="chart"
          :palace="getPalaceByBranch('卯')"
          :is-selected="isSelected('卯')"
          :is-sanfang="isSanfangByBranch('卯')"
          :is-duigong="isDuigongByBranch('卯')"
          :flow-year-branch="props.flowYearBranch"
          :flow-year-stem="props.flowYearStem"
          @click="handleClickByBranch('卯')"
          @hover="onPalaceHover('卯')"
          @leave="onPalaceLeave"
        />
        <PalaceBox
          class="palace-xu"
          :chart="chart"
          :palace="getPalaceByBranch('戌')"
          :is-selected="isSelected('戌')"
          :is-sanfang="isSanfangByBranch('戌')"
          :is-duigong="isDuigongByBranch('戌')"
          :flow-year-branch="props.flowYearBranch"
          :flow-year-stem="props.flowYearStem"
          @click="handleClickByBranch('戌')"
          @hover="onPalaceHover('戌')"
          @leave="onPalaceLeave"
        />

        <div class="center-hub">
          <dl class="center-grid">
            <div class="center-item">
              <dt>阳历</dt>
              <dd>{{ chart.solarDate }}</dd>
            </div>
            <div class="center-item">
              <dt>农历</dt>
              <dd>
                {{ chart.lunarDate.year }}年{{ chart.lunarDate.month }}月{{ chart.lunarDate.day }}日
                <span v-if="chart.lunarDate.isLeap" class="leap-tag">闰</span>
              </dd>
            </div>
            <div class="center-item">
              <dt>生肖</dt>
              <dd>{{ chart.zodiac }}</dd>
            </div>
            <div class="center-item">
              <dt>星座</dt>
              <dd>{{ chart.sign }}</dd>
            </div>
            <div class="center-item">
              <dt>五行局</dt>
              <dd class="highlight">{{ chart.fiveElementsName }}</dd>
            </div>
            <div class="center-item">
              <dt>命宫</dt>
              <dd>{{ chart.palaces[chart.soulIndex]?.name }} · {{ chart.palaces[chart.soulIndex]?.branch }}</dd>
            </div>
            <div class="center-item">
              <dt>身宫</dt>
              <dd>{{ chart.palaces[chart.bodyIndex]?.name }} · {{ chart.palaces[chart.bodyIndex]?.branch }}</dd>
            </div>
            <div class="center-item">
              <dt>命主</dt>
              <dd class="highlight">{{ chart.soul }}</dd>
            </div>
            <div class="center-item">
              <dt>身主</dt>
              <dd class="highlight">{{ chart.body }}</dd>
            </div>
          </dl>

          <dl class="center-row">
            <div v-for="pillar in pillars" :key="pillar.label" class="center-item">
              <dt>{{ pillar.label }}</dt>
              <dd class="highlight">{{ pillar.stem }}{{ pillar.branch }}</dd>
            </div>
          </dl>
        </div>
      </div>

      <div class="row">
        <PalaceBox
          v-for="branch in row4"
          :key="branch"
          :chart="chart"
          :palace="getPalaceByBranch(branch)"
          :is-selected="isSelected(branch)"
          :is-sanfang="isSanfangByBranch(branch)"
          :is-duigong="isDuigongByBranch(branch)"
          :flow-year-branch="props.flowYearBranch"
          :flow-year-stem="props.flowYearStem"
          @click="handleClickByBranch(branch)"
          @hover="onPalaceHover(branch)"
          @leave="onPalaceLeave"
        />
      </div>
      </div>
    </div>

    <div v-else class="empty" role="status">
      <div class="empty-icon" aria-hidden="true">
        <svg width="64" height="64" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
          <rect x="8" y="8" width="48" height="48" rx="8" stroke="currentColor" stroke-width="1.5" opacity="0.3"/>
          <path d="M20 32h24M32 20v24" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" opacity="0.5"/>
        </svg>
      </div>
      <p class="empty-title">{{ loading ? '正在排盘…' : '尚未生成命盘' }}</p>
      <p class="empty-desc">
        {{ loading ? '请稍候' : '在右侧填写出生信息，点击「开始排盘」' }}
      </p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, nextTick, onMounted, onUnmounted, ref, watch } from 'vue'
import type { Chart, Palace, Branch, Stem } from '@ziweidoushu/core'
import PalaceBox from './PalaceBox.vue'

const props = defineProps<{
  chart: Chart | null
  loading?: boolean
  flowYearBranch?: Branch
  flowYearStem?: Stem
}>()

const emit = defineEmits<{ 'palace-click': [palace: Palace] }>()

const selectedPalace = ref<Palace | null>(null)
const hoverPalace = ref<Palace | null>(null)
const chartWrapperRef = ref<HTMLElement | null>(null)

interface RelationLine {
  x1: number
  y1: number
  x2: number
  y2: number
  type: 'sanfang' | 'duigong'
}

const relationLines = ref<RelationLine[]>([])

const row1: Branch[] = ['巳', '午', '未', '申']
const row4: Branch[] = ['寅', '丑', '子', '亥']

/** 悬浮优先，否则沿用点击选中 */
const highlightPalace = computed(() => hoverPalace.value ?? selectedPalace.value)

const pillars = computed(() => {
  if (!props.chart) return []
  const c = props.chart
  return [
    { label: '年', stem: c.yearStemBranch.stem, branch: c.yearStemBranch.branch },
    { label: '月', stem: c.monthStemBranch.stem, branch: c.monthStemBranch.branch },
    { label: '日', stem: c.dayStemBranch.stem, branch: c.dayStemBranch.branch },
    { label: '时', stem: c.hourStemBranch.stem, branch: c.hourStemBranch.branch }
  ]
})

const getPalaceByBranch = (branch: Branch): Palace | undefined => {
  if (!props.chart) return undefined
  return props.chart.palaces.find(p => p.branch === branch)
}

const getIndexByBranch = (branch: Branch): number => {
  return getPalaceByBranch(branch)?.index ?? -1
}

const getSanfang = (idx: number) => ({
  sanfang: [(idx + 4) % 12, (idx + 8) % 12],
  duigong: (idx + 6) % 12
})

const isSelected = (branch: Branch) => {
  const palace = getPalaceByBranch(branch)
  return highlightPalace.value?.index === palace?.index
}

const isSanfangByBranch = (branch: Branch) => {
  if (!highlightPalace.value) return false
  const rel = getSanfang(highlightPalace.value.index)
  return rel.sanfang.includes(getIndexByBranch(branch))
}

const isDuigongByBranch = (branch: Branch) => {
  if (!highlightPalace.value) return false
  return getSanfang(highlightPalace.value.index).duigong === getIndexByBranch(branch)
}

function getPalaceElement(branch: Branch): HTMLElement | null {
  return chartWrapperRef.value?.querySelector(`[data-branch="${branch}"]`) ?? null
}

function getCenterPoint(el: HTMLElement, container: HTMLElement) {
  const containerRect = container.getBoundingClientRect()
  const rect = el.getBoundingClientRect()
  return {
    x: rect.left + rect.width / 2 - containerRect.left,
    y: rect.top + rect.height / 2 - containerRect.top
  }
}

function updateRelationLines() {
  if (!hoverPalace.value || !chartWrapperRef.value || !props.chart) {
    relationLines.value = []
    return
  }

  const container = chartWrapperRef.value
  const selfEl = getPalaceElement(hoverPalace.value.branch)
  if (!selfEl) {
    relationLines.value = []
    return
  }

  const self = getCenterPoint(selfEl, container)
  const rel = getSanfang(hoverPalace.value.index)
  const lines: RelationLine[] = []

  for (const idx of rel.sanfang) {
    const branch = props.chart.palaces[idx]?.branch
    if (!branch) continue
    const target = getPalaceElement(branch)
    if (!target) continue
    const point = getCenterPoint(target, container)
    lines.push({
      x1: self.x,
      y1: self.y,
      x2: point.x,
      y2: point.y,
      type: 'sanfang'
    })
  }

  const duigongBranch = props.chart.palaces[rel.duigong]?.branch
  if (duigongBranch) {
    const duigongEl = getPalaceElement(duigongBranch)
    if (duigongEl) {
      const point = getCenterPoint(duigongEl, container)
      lines.push({
        x1: self.x,
        y1: self.y,
        x2: point.x,
        y2: point.y,
        type: 'duigong'
      })
    }
  }

  relationLines.value = lines
}

async function onPalaceHover(branch: Branch) {
  const palace = getPalaceByBranch(branch)
  if (!palace) return
  hoverPalace.value = palace
  await nextTick()
  updateRelationLines()
}

function onPalaceLeave(event: MouseEvent) {
  const related = event.relatedTarget
  if (related instanceof Node && chartWrapperRef.value?.contains(related)) {
    return
  }
  hoverPalace.value = null
  relationLines.value = []
}

const handleClickByBranch = (branch: Branch) => {
  const palace = getPalaceByBranch(branch)
  if (palace) {
    selectedPalace.value = selectedPalace.value?.index === palace.index ? null : palace
    emit('palace-click', palace)
  }
}

let resizeObserver: ResizeObserver | null = null

onMounted(() => {
  resizeObserver = new ResizeObserver(() => {
    if (hoverPalace.value) updateRelationLines()
  })
})

watch(chartWrapperRef, (el, _, onCleanup) => {
  if (!resizeObserver || !el) return
  resizeObserver.observe(el)
  onCleanup(() => resizeObserver?.unobserve(el))
})

onUnmounted(() => {
  resizeObserver?.disconnect()
})

watch(
  () => props.chart,
  () => {
    selectedPalace.value = null
    hoverPalace.value = null
    relationLines.value = []
  }
)
</script>

<style scoped>
.astrolabe-chart {
  position: relative;
}

.chart-wrapper {
  position: relative;
}

.relation-lines {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
  z-index: 2;
  overflow: visible;
}

.relation-lines line {
  transition: opacity var(--duration-fast) var(--ease-out);
}

.relation-lines line.sanfang {
  stroke: var(--color-accent-purple);
  stroke-width: 1.5;
  stroke-dasharray: 7 5;
  opacity: 0.9;
}

.relation-lines line.duigong {
  stroke: var(--color-accent-cyan);
  stroke-width: 1.25;
  opacity: 0.85;
}

@media (prefers-reduced-motion: reduce) {
  .relation-lines line {
    transition: none;
  }
}

.chart-container {
  position: relative;
  z-index: 1;
  display: flex;
  flex-direction: column;
  gap: 3px;
  max-width: 920px;
  margin: 0 auto;
}

.row {
  display: flex;
  gap: 3px;
}

.row > * {
  flex: 1;
  min-width: 0;
}

.middle-grid {
  display: grid;
  grid-template-columns: 1fr 2fr 1fr;
  grid-template-rows: 1fr 1fr;
  gap: 3px;
  min-height: 340px;
}

.palace-chen { grid-area: 1 / 1 / 2 / 2; }
.palace-you { grid-area: 1 / 3 / 2 / 4; }
.palace-mao { grid-area: 2 / 1 / 3 / 2; }
.palace-xu { grid-area: 2 / 3 / 3 / 4; }

.center-hub {
  grid-area: 1 / 2 / 3 / 3;
  background: var(--color-bg-surface);
  border: 1px solid var(--color-border-subtle);
  border-radius: var(--radius-md);
  padding: var(--space-3) var(--space-4);
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: var(--space-3);
  min-width: 0;
}

.center-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: var(--space-2) var(--space-4);
  margin: 0;
}

.center-row {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: var(--space-2) var(--space-3);
  margin: 0;
  padding-top: var(--space-2);
  border-top: 1px solid var(--color-border-subtle);
}

.center-item {
  display: flex;
  flex-direction: row;
  align-items: baseline;
  gap: 6px;
  white-space: nowrap;
}

.center-item dt {
  flex-shrink: 0;
  margin: 0;
  font-size: var(--text-xs);
  color: var(--color-text-muted);
}

.center-item dd {
  margin: 0;
  min-width: 0;
  font-size: var(--text-sm);
  color: var(--color-text-secondary);
}

.center-item dd.highlight {
  color: var(--color-primary);
  font-weight: 600;
  font-family: var(--font-serif);
}

.leap-tag {
  display: inline-block;
  margin-left: 4px;
  padding: 0 4px;
  font-size: 10px;
  border-radius: 3px;
  background: var(--color-primary-muted);
  color: var(--color-primary);
}

.empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: min(70dvh, 640px);
  padding: var(--space-8);
  text-align: center;
  border: 1px dashed var(--color-border);
  border-radius: var(--radius-lg);
  background: var(--color-bg-elevated);
}

.empty-icon {
  color: var(--color-text-muted);
  margin-bottom: var(--space-4);
}

.empty-title {
  margin: 0 0 var(--space-2);
  font-family: var(--font-serif);
  font-size: var(--text-lg);
  color: var(--color-text-secondary);
}

.empty-desc {
  margin: 0;
  font-size: var(--text-sm);
  color: var(--color-text-muted);
  max-width: 280px;
}

@media (max-width: 1024px) {
  .middle-grid {
    grid-template-columns: 1fr 1fr;
    grid-template-rows: auto auto auto auto auto;
    min-height: auto;
  }

  .center-hub {
    grid-area: 1 / 1 / 2 / 3;
    order: -1;
  }

  .palace-chen { grid-area: 2 / 1 / 3 / 2; }
  .palace-you { grid-area: 2 / 2 / 3 / 3; }
  .palace-mao { grid-area: 3 / 1 / 4 / 2; }
  .palace-xu { grid-area: 3 / 2 / 4 / 3; }
}

@media (max-width: 768px) {
  .row:not(.middle-grid) {
    flex-direction: column;
  }

  .middle-grid {
    grid-template-columns: 1fr;
  }

  .center-hub {
    grid-area: auto;
  }

  .palace-chen,
  .palace-you,
  .palace-mao,
  .palace-xu {
    grid-area: auto;
  }

  .center-grid {
    grid-template-columns: 1fr;
  }

  .center-row {
    grid-template-columns: repeat(2, 1fr);
  }
}
</style>
