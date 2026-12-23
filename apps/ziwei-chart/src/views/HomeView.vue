<template>
  <div class="home-view">
    <header class="app-header">
      <div class="brand">
        <span class="brand-mark" aria-hidden="true">紫微</span>
        <div class="brand-text">
          <h1 class="brand-title">紫微排盘</h1>
          <p class="brand-subtitle">输入生辰，生成命盘与结构化解读</p>
        </div>
      </div>
      <p v-if="chart" class="header-meta" aria-live="polite">
        {{ chart.fiveElementsName }} · {{ chart.yearStemBranch.stem }}{{ chart.yearStemBranch.branch }}年 · {{ chart.gender }}
      </p>
    </header>

    <main class="main-content">
      <section class="chart-section" aria-label="命盘区域">
        <AstrolabeChart
          :chart="chart"
          :loading="loading"
          :flow-year-branch="flowYearInfo.branch"
          :flow-year-stem="flowYearInfo.stem"
          @palace-click="handlePalaceClick"
        />
        <InterpretationPanel :result="interpretation" />
      </section>

      <aside class="input-panel" aria-label="排盘设置">
        <ChartInput
          :loading="loading"
          :interpret-school="interpretSchool"
          @submit="handleSubmit"
          @update:flow-year="handleFlowYearChange"
          @update:interpret-school="interpretSchool = $event"
        />
      </aside>
    </main>

    <PalaceDetail
      v-model="detailVisible"
      :palace="selectedPalace"
      :chart="chart"
      :interpret-school="interpretSchool"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { ElMessage } from 'element-plus'
import { computeChart, getYearStemBranchFromYear, type Chart, type Palace } from '@ziweidoushu/core'
import { interpretChart, type SchoolId } from '@ziweidoushu/interpretation'
import ChartInput from '../components/ChartInput.vue'
import AstrolabeChart from '../components/AstrolabeChart.vue'
import InterpretationPanel from '../components/InterpretationPanel.vue'
import PalaceDetail from '../components/PalaceDetail.vue'

const loading = ref(false)
const chart = ref<Chart | null>(null)
const detailVisible = ref(false)
const selectedPalace = ref<Palace | null>(null)
const flowYear = ref(new Date().getFullYear())
const interpretSchool = ref<SchoolId>('sanhe')

const flowYearInfo = computed(() => getYearStemBranchFromYear(flowYear.value))

const interpretation = computed(() => {
  if (!chart.value) return null
  return interpretChart(chart.value, { school: interpretSchool.value })
})

const handleFlowYearChange = (year: number) => {
  flowYear.value = year
}

const handleSubmit = async (data: { date: Date; gender: '男' | '女'; flowYear: number }) => {
  flowYear.value = data.flowYear
  loading.value = true
  try {
    chart.value = computeChart({ date: data.date, gender: data.gender })
    ElMessage.success('排盘成功')
  } catch {
    ElMessage.error('排盘失败，请检查输入后重试')
  } finally {
    loading.value = false
  }
}

const handlePalaceClick = (palace: Palace) => {
  selectedPalace.value = palace
  detailVisible.value = true
}
</script>

<style scoped>
.home-view {
  min-height: 100dvh;
  display: flex;
  flex-direction: column;
  background:
    radial-gradient(ellipse 80% 50% at 50% -20%, rgba(167, 139, 250, 0.08), transparent),
    var(--color-bg-base);
}

.app-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-4);
  height: var(--header-height);
  padding: 0 var(--space-6);
  border-bottom: 1px solid var(--color-border-subtle);
  background: rgba(18, 21, 28, 0.85);
  backdrop-filter: blur(12px);
  position: sticky;
  top: 0;
  z-index: 100;
}

.brand {
  display: flex;
  align-items: center;
  gap: var(--space-3);
}

.brand-mark {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 36px;
  border-radius: var(--radius-sm);
  background: var(--color-primary-muted);
  border: 1px solid var(--color-primary-border);
  color: var(--color-primary);
  font-family: var(--font-serif);
  font-size: var(--text-sm);
  font-weight: 600;
}

.brand-title {
  margin: 0;
  font-family: var(--font-serif);
  font-size: var(--text-lg);
  font-weight: 600;
  color: var(--color-text);
  line-height: 1.2;
}

.brand-subtitle {
  margin: 2px 0 0;
  font-size: var(--text-xs);
  color: var(--color-text-muted);
}

.header-meta {
  margin: 0;
  font-size: var(--text-sm);
  color: var(--color-text-secondary);
  padding: var(--space-1) var(--space-3);
  border-radius: var(--radius-sm);
  background: var(--color-bg-muted);
  border: 1px solid var(--color-border-subtle);
}

.main-content {
  display: flex;
  flex: 1;
  min-height: 0;
}

.chart-section {
  flex: 1;
  padding: var(--space-4) var(--space-6);
  overflow: auto;
  min-width: 0;
}

.input-panel {
  width: var(--sidebar-width);
  flex-shrink: 0;
  background: var(--color-bg-elevated);
  border-left: 1px solid var(--color-border-subtle);
  overflow-y: auto;
}

@media (max-width: 1024px) {
  .app-header {
    flex-wrap: wrap;
    height: auto;
    padding: var(--space-3) var(--space-4);
  }

  .main-content {
    flex-direction: column;
  }

  .input-panel {
    width: 100%;
    border-left: none;
    border-top: 1px solid var(--color-border-subtle);
  }

  .chart-section {
    padding: var(--space-3) var(--space-4);
  }
}
</style>
