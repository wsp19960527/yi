<template>
  <el-dialog
    v-model="visible"
    :title="dialogTitle"
    width="520px"
    class="palace-detail-dialog"
    append-to-body
    destroy-on-close
  >
    <div v-if="palace" class="palace-detail">
      <div v-if="palaceInterpretation" class="detail-section interp-block">
        <h4>宫位解读</h4>
        <p class="interp-summary">{{ palaceInterpretation.summary }}</p>
        <div v-for="section in palaceInterpretation.sections" :key="section.title" class="interp-sub">
          <p class="interp-sub-title">{{ section.title }}</p>
          <ul class="interp-list">
            <li v-for="(bullet, i) in section.bullets" :key="i">{{ bullet }}</li>
          </ul>
        </div>
      </div>

      <div v-if="palace.decadal" class="detail-section">
        <h4>大限</h4>
        <p>{{ palace.decadal.range[0] }} – {{ palace.decadal.range[1] }} 岁</p>
        <p class="sub">{{ palace.decadal.stem }} · {{ palace.decadal.branch }}</p>
      </div>

      <div class="detail-section inline-meta">
        <div class="meta-card">
          <span class="meta-label">长生</span>
          <span class="meta-value">{{ palace.changsheng12 }}</span>
        </div>
        <div class="meta-card">
          <span class="meta-label">博士</span>
          <span class="meta-value">{{ palace.boshi12 }}</span>
        </div>
      </div>

      <div v-if="palace.ages.length" class="detail-section">
        <h4>小限</h4>
        <p class="sub ages-list">{{ palace.ages.join('、') }} 岁（虚岁）</p>
      </div>

      <div class="detail-section">
        <h4>主星 <span class="count">{{ palace.majorStars.length }}</span></h4>
        <div class="star-list">
          <span
            v-for="star in palace.majorStars"
            :key="star.name"
            class="star-chip major"
            :class="getStarClass(star)"
          >
            {{ star.name }}
            <span v-if="getStarBrightnessLabel(star)" class="sub">({{ getStarBrightnessLabel(star) }})</span>
            <span v-else-if="star.brightness" class="sub">({{ getBrightnessText(star.brightness) }})</span>
            <span v-if="star.mutagen" class="mutagen">{{ getMutagenText(star.mutagen) }}</span>
          </span>
          <span v-if="!palace.majorStars.length" class="empty-stars">无主星</span>
        </div>
      </div>

      <div v-if="palace.minorStars.length" class="detail-section">
        <h4>辅星 <span class="count">{{ palace.minorStars.length }}</span></h4>
        <div class="star-list">
          <span
            v-for="star in palace.minorStars"
            :key="star.name"
            class="star-chip minor"
          >
            {{ star.name }}
            <span v-if="star.mutagen" class="mutagen">{{ getMutagenText(star.mutagen) }}</span>
          </span>
        </div>
      </div>

      <div v-if="palace.adjectiveStars.length" class="detail-section">
        <h4>杂曜 <span class="count">{{ palace.adjectiveStars.length }}</span></h4>
        <div class="star-list">
          <span
            v-for="star in palace.adjectiveStars"
            :key="star.name"
            class="star-chip adj"
          >
            {{ star.name }}
          </span>
        </div>
      </div>
    </div>
  </el-dialog>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { getBrightnessLabel, type Chart, type Palace, type Brightness, type Mutagen, type Star } from '@ziweidoushu/core'
import { interpretPalace, type SchoolId } from '@ziweidoushu/interpretation'

const props = defineProps<{
  modelValue: boolean
  palace: Palace | null
  chart: Chart | null
  interpretSchool?: SchoolId
}>()

const emit = defineEmits<{ 'update:modelValue': [value: boolean] }>()

const visible = computed({
  get: () => props.modelValue,
  set: (value) => emit('update:modelValue', value)
})

const palaceInterpretation = computed(() => {
  if (!props.chart || !props.palace) return null
  return interpretPalace(props.chart, props.palace.index, {
    school: props.interpretSchool ?? 'sanhe'
  })
})

const dialogTitle = computed(() => {
  if (!props.palace) return '宫位详情'
  const tags = []
  if (props.palace.isSoulPalace) tags.push('命宫')
  if (props.palace.isBodyPalace) tags.push('身宫')
  const tagStr = tags.length ? ` · ${tags.join(' ')}` : ''
  return `${props.palace.name}（${props.palace.stem}${props.palace.branch}）${tagStr}`
})

const getStarBrightnessLabel = (star: Star) => {
  if (!props.palace) return undefined
  return getBrightnessLabel(star.name, props.palace.index)
}

const getBrightnessText = (brightness: Brightness): string => {
  const map: Record<Brightness, string> = {
    miao: '庙', wang: '旺', li: '利', xian: '陷', ji: '吉'
  }
  return map[brightness]
}

const getMutagenText = (mutagen: Mutagen): string => {
  const map: Record<Mutagen, string> = {
    lu: '禄', quan: '权', ke: '科', ji: '忌'
  }
  return map[mutagen]
}

const getStarClass = (star: Star) => {
  const classes: string[] = []
  if (star.brightness) classes.push(`brightness-${star.brightness}`)
  if (star.mutagen) classes.push(`mutagen-${star.mutagen}`)
  return classes.join(' ')
}
</script>

<style scoped>
.palace-detail {
  max-height: 65vh;
  overflow-y: auto;
}

.detail-section {
  margin-bottom: var(--space-5);
}

.detail-section:last-child {
  margin-bottom: 0;
}

.detail-section h4 {
  margin: 0 0 var(--space-2);
  font-size: var(--text-sm);
  font-weight: 600;
  color: var(--color-text-secondary);
}

.count {
  font-weight: 400;
  color: var(--color-text-muted);
}

.detail-section p {
  margin: 4px 0;
  color: var(--color-text);
  font-size: var(--text-base);
}

.detail-section p.sub {
  color: var(--color-text-muted);
  font-size: var(--text-sm);
}

.inline-meta {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: var(--space-3);
}

.meta-card {
  padding: var(--space-3);
  background: var(--color-bg-muted);
  border: 1px solid var(--color-border-subtle);
  border-radius: var(--radius-sm);
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.meta-label {
  font-size: var(--text-xs);
  color: var(--color-text-muted);
}

.meta-value {
  font-size: var(--text-md);
  font-weight: 600;
  color: var(--color-primary);
}

.star-list {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-2);
}

.star-chip {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 6px 10px;
  border-radius: var(--radius-sm);
  font-size: var(--text-sm);
  border: 1px solid var(--color-border);
  background: var(--color-bg-muted);
  color: var(--color-text);
}

.star-chip.major {
  font-weight: 600;
}

.star-chip.minor {
  color: var(--color-text-secondary);
}

.star-chip.adj {
  font-size: var(--text-xs);
  color: var(--color-text-muted);
  background: transparent;
}

.empty-stars {
  font-size: var(--text-sm);
  color: var(--color-text-muted);
}

.sub {
  font-size: var(--text-xs);
  font-weight: 400;
  opacity: 0.85;
}

.mutagen {
  font-size: var(--text-xs);
  color: var(--color-error);
  font-weight: 700;
}

.brightness-miao { color: var(--color-star-miao); border-color: rgba(239, 68, 68, 0.3); }
.brightness-wang { color: var(--color-star-wang); border-color: rgba(245, 158, 11, 0.3); }
.mutagen-lu { border-color: rgba(251, 191, 36, 0.35); }
.mutagen-ji { border-color: rgba(248, 113, 113, 0.35); }

.interp-block {
  padding: var(--space-3);
  background: var(--color-bg-muted);
  border: 1px solid var(--color-border-subtle);
  border-radius: var(--radius-sm);
}

.interp-summary {
  margin: 0 0 var(--space-2);
  font-size: var(--text-sm);
  font-weight: 600;
  color: var(--color-text);
}

.interp-sub {
  margin-top: var(--space-2);
}

.interp-sub-title {
  margin: 0 0 4px;
  font-size: var(--text-xs);
  font-weight: 600;
  color: var(--color-text-muted);
}

.interp-list {
  margin: 0;
  padding-left: var(--space-4);
  font-size: var(--text-sm);
  line-height: 1.55;
  color: var(--color-text-secondary);
}
</style>

<style>
.palace-detail-dialog.el-dialog {
  --el-dialog-bg-color: var(--color-bg-surface);
  --el-dialog-border-radius: var(--radius-lg);
  border: 1px solid var(--color-border);
  box-shadow: var(--shadow-lg);
}

.palace-detail-dialog .el-dialog__header {
  margin: 0;
  padding: var(--space-4) var(--space-5);
  border-bottom: 1px solid var(--color-border-subtle);
  background: var(--color-bg-muted);
}

.palace-detail-dialog .el-dialog__title {
  font-family: var(--font-serif);
  font-size: var(--text-md);
  font-weight: 600;
  color: var(--color-text);
}

.palace-detail-dialog .el-dialog__headerbtn .el-dialog__close {
  color: var(--color-text-muted);
}

.palace-detail-dialog .el-dialog__body {
  padding: var(--space-5);
  background: var(--color-bg-surface);
}
</style>
