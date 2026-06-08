<template>
  <el-dialog
    v-model="visible"
    :title="`${palace?.name} (${palace?.stem}${palace?.branch})`"
    width="500px"
    class="palace-detail-dialog"
  >
    <div v-if="palace" class="palace-detail">
      <!-- 大限信息 -->
      <div v-if="palace.decadal" class="detail-section">
        <h4>大限</h4>
        <p>{{ palace.decadal.range[0] }} - {{ palace.decadal.range[1] }} 岁</p>
        <p>天干：{{ palace.decadal.stem }}，地支：{{ palace.decadal.branch }}</p>
      </div>
      
      <!-- 长生十二神 -->
      <div class="detail-section">
        <h4>长生十二神</h4>
        <p class="highlight">{{ palace.changsheng12 }}</p>
      </div>
      
      <!-- 博士十二神 -->
      <div class="detail-section">
        <h4>博士十二神</h4>
        <p>{{ palace.boshi12 }}</p>
      </div>
      
      <!-- 主星 -->
      <div class="detail-section">
        <h4>主星 ({{ palace.majorStars.length }}颗)</h4>
        <div class="star-list">
          <el-tag
            v-for="star in palace.majorStars"
            :key="star.name"
            :type="getBrightnessType(star.brightness)"
            class="star-tag"
            size="large"
          >
            {{ star.name }}
            <span v-if="star.brightness" class="brightness">({{ getBrightnessText(star.brightness) }})</span>
            <span v-if="star.mutagen" class="mutagen">{{ getMutagenText(star.mutagen) }}</span>
          </el-tag>
        </div>
      </div>
      
      <!-- 辅星 -->
      <div class="detail-section" v-if="palace.minorStars.length > 0">
        <h4>辅星 ({{ palace.minorStars.length }}颗)</h4>
        <div class="star-list">
          <el-tag
            v-for="star in palace.minorStars"
            :key="star.name"
            :type="star.mutagen ? 'danger' : 'info'"
            class="star-tag"
          >
            {{ star.name }}
            <span v-if="star.mutagen" class="mutagen">{{ getMutagenText(star.mutagen) }}</span>
          </el-tag>
        </div>
      </div>
      
      <!-- 杂曜 -->
      <div class="detail-section" v-if="palace.adjectiveStars.length > 0">
        <h4>杂曜 ({{ palace.adjectiveStars.length }}颗)</h4>
        <div class="star-list">
          <el-tag
            v-for="star in palace.adjectiveStars"
            :key="star.name"
            type="info"
            effect="plain"
            class="star-tag"
          >
            {{ star.name }}
          </el-tag>
        </div>
      </div>
    </div>
  </el-dialog>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import type { Palace, Brightness, Mutagen } from '@ziweidoushu/core'

const props = defineProps<{
  modelValue: boolean
  palace: Palace | null
}>()

const emit = defineEmits<{
  'update:modelValue': [value: boolean]
}>()

const visible = computed({
  get: () => props.modelValue,
  set: (value) => emit('update:modelValue', value)
})

// 获取亮度文字
const getBrightnessText = (brightness: Brightness): string => {
  const map: Record<Brightness, string> = {
    miao: '庙',
    wang: '旺',
    li: '利',
    xian: '陷',
    ji: '忌'
  }
  return map[brightness]
}

// 获取亮度对应的 tag 类型
const getBrightnessType = (brightness?: Brightness): any => {
  if (!brightness) return ''
  const map: Record<Brightness, any> = {
    miao: 'danger',
    wang: 'warning',
    li: 'success',
    xian: 'info',
    ji: 'info'
  }
  return map[brightness]
}

// 获取四化文字
const getMutagenText = (mutagen: Mutagen): string => {
  const map: Record<Mutagen, string> = {
    lu: '禄',
    quan: '权',
    ke: '科',
    ji: '忌'
  }
  return map[mutagen]
}
</script>

<style scoped lang="scss">
.palace-detail {
  max-height: 60vh;
  overflow-y: auto;
}

.detail-section {
  margin-bottom: 20px;
  
  &:last-child {
    margin-bottom: 0;
  }
  
  h4 {
    margin: 0 0 8px 0;
    padding-bottom: 6px;
    border-bottom: 1px solid #ebeef5;
    color: #303133;
    font-size: 15px;
  }
  
  p {
    margin: 4px 0;
    color: #606266;
    font-size: 14px;
    
    &.highlight {
      color: #409eff;
      font-weight: 600;
      font-size: 16px;
    }
  }
}

.star-list {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.star-tag {
  font-size: 14px;
  
  .brightness {
    font-size: 12px;
    margin-left: 4px;
    opacity: 0.8;
  }
  
  .mutagen {
    font-size: 12px;
    margin-left: 4px;
    color: #f56c6c;
    font-weight: 600;
  }
}

:deep(.el-dialog__header) {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  margin: 0;
  padding: 16px 20px;
  
  .el-dialog__title {
    color: #fff;
    font-weight: 600;
  }
  
  .el-dialog__headerbtn .el-dialog__close {
    color: #fff;
  }
}
</style>
