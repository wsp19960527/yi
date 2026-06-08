<template>
  <div 
    v-if="palace"
    class="palace-box"
    :class="{
      'is-selected': isSelected,
      'is-sanfang': isSanfang,
      'is-duigong': isDuigong
    }"
    @click="$emit('click')"
  >
    <!-- 顶部：大限 + 长生十二神 -->
    <div class="palace-header">
      <div class="decadal" v-if="palace.decadal">
        <span class="decadal-label">大限</span>
        <span class="decadal-stem">{{ palace.decadal.stem }}</span>
        <span class="decadal-age">{{ palace.decadal.range[0] }} - {{ palace.decadal.range[1] }}</span>
      </div>
      <div class="changsheng">
        {{ palace.changsheng12 }}
      </div>
    </div>
    
    <!-- 主体区域 -->
    <div class="palace-body">
      <!-- 左侧：杂曜 -->
      <div class="side-stars left">
        <div v-for="star in palace.adjectiveStars.slice(0, 4)" :key="star.name" class="star-item">
          {{ star.name }}
        </div>
      </div>
      
      <!-- 中间：主星 -->
      <div class="main-stars">
        <div v-for="star in palace.majorStars" :key="star.name" class="star-item main" :class="getStarClass(star)">
          {{ star.name }}<span v-if="star.brightness" class="brightness">{{ formatBrightness(star.brightness) }}</span>
          <span v-if="star.mutagen" class="mutagen">{{ formatMutagen(star.mutagen) }}</span>
        </div>
      </div>
      
      <!-- 右侧：辅星 -->
      <div class="side-stars right">
        <div v-for="star in palace.minorStars.slice(0, 4)" :key="star.name" class="star-item">
          {{ star.name }}
        </div>
      </div>
    </div>
    
    <!-- 底部：宫位信息 -->
    <div class="palace-footer">
      <div class="footer-left">
        <span class="branch">{{ palace.branch }}</span>
        <span v-if="palace.isSoulPalace" class="marker soul">命</span>
        <span v-if="palace.isBodyPalace" class="marker body">身</span>
      </div>
      <div class="footer-center">
        <span class="palace-name">{{ palace.name }}</span>
      </div>
      <div class="footer-right">
        <span class="palace-stem">{{ palace.stem }}</span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { Palace, Star, Brightness, Mutagen } from '@ziweidoushu/core'

const props = defineProps<{
  palace?: Palace
  isSelected: boolean
  isSanfang: boolean
  isDuigong: boolean
}>()

defineEmits<{
  click: []
}>()

// 格式化亮度
const formatBrightness = (b: Brightness) => {
  const map: Record<Brightness, string> = {
    miao: '庙',
    wang: '旺',
    li: '利',
    xian: '陷',
    ji: '吉'
  }
  return map[b] || b
}

// 格式化四化
const formatMutagen = (m: Mutagen) => {
  const map: Record<Mutagen, string> = {
    lu: '禄',
    quan: '权',
    ke: '科',
    ji: '忌'
  }
  return map[m] || m
}

// 星耀样式类
const getStarClass = (star: Star) => {
  const classes: string[] = []
  
  // 根据庙旺利陷设置颜色
  if (star.brightness) {
    switch (star.brightness) {
      case 'miao': classes.push('brightness-miao'); break
      case 'wang': classes.push('brightness-wang'); break
      case 'li': classes.push('brightness-li'); break
      case 'xian': classes.push('brightness-xian'); break
      case 'ji': classes.push('brightness-ji'); break
    }
  }
  
  // 四化标记
  if (star.mutagen) {
    classes.push(`mutagen-${star.mutagen}`)
  }
  
  return classes.join(' ')
}
</script>

<style scoped>
.palace-box {
  background: #0f0f0f;
  border: 1px solid #222;
  border-radius: 8px;
  padding: 8px;
  display: flex;
  flex-direction: column;
  gap: 6px;
  cursor: pointer;
  transition: all 0.2s;
  min-height: 160px;
}

.palace-box:hover {
  border-color: #333;
  background: #121212;
}

.palace-box.is-selected {
  border-color: #6366f1;
  background: rgba(99, 102, 241, 0.08);
}

.palace-box.is-sanfang {
  border-color: #8b5cf6;
  background: rgba(139, 92, 246, 0.06);
}

.palace-box.is-duigong {
  border-color: #06b6d4;
  background: rgba(6, 182, 212, 0.06);
}

/* 顶部 */
.palace-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 11px;
  padding-bottom: 4px;
  border-bottom: 1px solid #1a1a1a;
}

.decadal {
  display: flex;
  gap: 4px;
  align-items: center;
}

.decadal-label {
  color: #666;
}

.decadal-stem {
  color: #8b5cf6;
  font-weight: 500;
}

.decadal-age {
  color: #555;
}

.changsheng {
  font-size: 10px;
  padding: 2px 6px;
  border-radius: 3px;
  background: #1a1a1a;
  color: #666;
}

/* 主体 */
.palace-body {
  display: flex;
  flex: 1;
  gap: 6px;
  padding: 4px 0;
}

.side-stars {
  flex: 0 0 28%;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.side-stars .star-item {
  font-size: 10px;
  color: #666;
}

.main-stars {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 4px;
}

.main-stars .star-item {
  font-size: 13px;
  font-weight: 500;
  color: #e0e0e0;
}

/* 亮度颜色 */
.brightness-miao {
  color: #ef4444 !important;
}

.brightness-wang {
  color: #f59e0b !important;
}

.brightness-li {
  color: #3b82f6 !important;
}

.brightness-xian {
  color: #444 !important;
}

.brightness-ji {
  color: #10b981 !important;
}

/* 四化颜色 */
.mutagen-lu {
  color: #f59e0b !important;
}

.mutagen-quan {
  color: #8b5cf6 !important;
}

.mutagen-ke {
  color: #3b82f6 !important;
}

.mutagen-ji {
  color: #ef4444 !important;
}

.brightness {
  font-size: 9px;
  margin-left: 2px;
  opacity: 0.8;
}

.mutagen {
  font-size: 9px;
  margin-left: 2px;
}

/* 底部 */
.palace-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-top: 6px;
  border-top: 1px solid #1a1a1a;
  font-size: 11px;
}

.footer-left {
  display: flex;
  align-items: center;
  gap: 4px;
}

.branch {
  color: #555;
}

.marker {
  font-size: 9px;
  padding: 1px 4px;
  border-radius: 3px;
  font-weight: 600;
}

.marker.soul {
  background: #6366f1;
  color: #fff;
}

.marker.body {
  background: #06b6d4;
  color: #fff;
}

.palace-name {
  font-size: 12px;
  font-weight: 600;
  color: #e0e0e0;
}

.palace-stem {
  color: #555;
}
</style>
