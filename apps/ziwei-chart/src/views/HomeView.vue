<template>
  <div class="home-view">
    <!-- 主内容区：左侧命盘，右侧输入 -->
    <main class="main-content">
      <!-- 左侧命盘 -->
      <section class="chart-section">
        <AstrolabeChart 
          :chart="chart" 
          @palace-click="handlePalaceClick"
        />
      </section>
      
      <!-- 右侧输入面板 -->
      <aside class="input-panel">
        <ChartInput 
          :loading="loading"
          @submit="handleSubmit"
        />
      </aside>
    </main>
    
    <!-- 宫位详情弹窗 -->
    <PalaceDetail 
      v-model="detailVisible"
      :palace="selectedPalace"
    />
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { ElMessage } from 'element-plus'
import { computeChart, type Chart, type Palace } from '@ziweidoushu/core'
import ChartInput from '../components/ChartInput.vue'
import AstrolabeChart from '../components/AstrolabeChart.vue'
import PalaceDetail from '../components/PalaceDetail.vue'

const loading = ref(false)
const chart = ref<Chart | null>(null)
const detailVisible = ref(false)
const selectedPalace = ref<Palace | null>(null)

const handleSubmit = async (data: { date: Date; gender: '男' | '女' }) => {
  loading.value = true
  try {
    const result = computeChart({ date: data.date, gender: data.gender })
    chart.value = result
    ElMessage.success('排盘成功！')
  } catch (error) {
    ElMessage.error('排盘失败')
  } finally {
    loading.value = false
  }
}

const handlePalaceClick = (palace: Palace) => {
  selectedPalace.value = palace
  detailVisible.value = true
}
</script>

<style>
.home-view {
  min-height: 100vh;
  background: #0d0d0d;
}

.main-content {
  display: flex;
  min-height: 100vh;
}

.chart-section {
  flex: 1;
  padding: 16px;
  overflow: auto;
}

.input-panel {
  width: 320px;
  background: #141414;
  border-left: 1px solid #222;
}

@media (max-width: 1024px) {
  .main-content { flex-direction: column; }
  .input-panel { width: 100%; border-left: none; border-top: 1px solid #222; }
}
</style>
