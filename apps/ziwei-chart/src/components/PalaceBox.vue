<template>
  <button
    v-if="palace"
    type="button"
    class="palace-box"
    :class="{
      'is-selected': isSelected,
      'is-sanfang': isSanfang,
      'is-duigong': isDuigong,
      'is-flow-year': isFlowYearPalace
    }"
    :aria-label="ariaLabel"
    :aria-pressed="isSelected"
    :data-branch="palace.branch"
    @click="$emit('click')"
    @mouseenter="$emit('hover')"
    @mouseleave="$emit('leave', $event)"
  >
    <div class="stars-area">
      <div class="main-stars-col">
        <div
          v-for="star in palace.majorStars"
          :key="star.name"
          class="major-star-row"
          :class="getStarClass(star)"
        >
          <PalaceHintTooltip
            v-if="getStarHint(star.name)"
            :title="getStarHint(star.name)!.title"
            :text="getStarHint(star.name)!.text"
            :source="getStarHint(star.name)!.source"
            trigger-class="star-name hint-trigger"
          >
            {{ star.name }}
          </PalaceHintTooltip>
          <span v-else class="star-name">{{ star.name }}</span>
          <span v-if="getStarBrightnessLabel(star)" class="star-brightness">
            {{ getStarBrightnessLabel(star) }}
          </span>
          <span
            v-if="star.mutagen"
            class="mutagen-badge"
            :class="`mutagen-${star.mutagen}`"
          >
            {{ formatMutagen(star.mutagen) }}
          </span>
        </div>
        <span v-if="!palace.majorStars.length" class="no-star">—</span>
      </div>

      <div class="adj-stars-col">
        <PalaceHintTooltip
          v-for="star in palace.adjectiveStars"
          :key="star.name"
          :title="getStarHint(star.name)?.title ?? star.name"
          :text="getStarHint(star.name)?.text ?? '暂无星情介绍'"
          :source="getStarHint(star.name)?.source"
          trigger-class="adj-star hint-trigger"
        >
          {{ star.name }}
        </PalaceHintTooltip>
      </div>

      <div class="minor-stars-col">
        <PalaceHintTooltip
          v-for="star in palace.minorStars"
          :key="star.name"
          :title="getStarHint(star.name)?.title ?? star.name"
          :text="getStarHint(star.name)?.text ?? '暂无星情介绍'"
          :source="getStarHint(star.name)?.source"
          trigger-class="minor-star hint-trigger"
        >
          {{ star.name }}
        </PalaceHintTooltip>
      </div>
    </div>

    <div v-if="showFlowTags" class="flow-tags">
      <span v-if="isFlowYearPalace && flowYearStem" class="tag tag-year">流年·{{ flowYearStem }}</span>
      <span v-if="palace.decadal" class="tag tag-decadal">大限·{{ palace.decadal.stem }}</span>
      <span v-if="palace.ages.length" class="tag tag-age">小限</span>
    </div>

    <div class="palace-footer">
      <div class="footer-left">
        <div class="stage-row">
          <span v-if="palace.boshi12" class="boshi">{{ palace.boshi12 }}</span>
          <span class="changsheng">{{ palace.changsheng12 }}</span>
        </div>
        <div class="name-row">
          <PalaceHintTooltip
            v-if="palaceHint"
            :title="palaceHint.title"
            :text="palaceHint.text"
            :source="palaceHint.source"
            trigger-class="palace-name hint-trigger"
          >
            {{ displayPalaceName }}
          </PalaceHintTooltip>
          <span v-else class="palace-name">{{ displayPalaceName }}</span>
          <span v-if="palace.isSoulPalace" class="marker soul">命</span>
          <span v-if="palace.isBodyPalace" class="marker body">身</span>
        </div>
      </div>

      <div class="footer-center">
        <div v-if="palace.ages.length" class="limit-ages" title="小限虚岁">
          {{ palace.ages.join(' ') }}
        </div>
        <div v-if="palace.decadal" class="decadal-range">
          {{ palace.decadal.range[0] }} - {{ palace.decadal.range[1] }}
        </div>
      </div>

      <div class="footer-right">
        <span class="stem-branch">{{ palace.stem }}{{ palace.branch }}</span>
      </div>
    </div>
  </button>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import {
  getBrightnessLabel,
  getMajorStarProperties,
  type Palace,
  type Star,
  type Mutagen,
  type Branch,
  type Stem,
  type Chart,
} from '@ziweidoushu/core'
import {
  buildStarProfileView,
  buildPalaceProfileView,
  formatStarProfileForTooltip,
  formatPalaceProfileForTooltip,
  isCatalogStar,
} from '@ziweidoushu/interpretation'
import PalaceHintTooltip from './PalaceHintTooltip.vue'

interface StarHint {
  title: string
  text: string
  source?: string
}

const props = defineProps<{
  palace?: Palace
  chart?: Chart
  isSelected: boolean
  isSanfang: boolean
  isDuigong: boolean
  flowYearBranch?: Branch
  flowYearStem?: Stem
}>()

defineEmits<{ click: []; hover: []; leave: [event: MouseEvent] }>()

const starHintMap = computed(() => {
  const map = new Map<string, StarHint>()
  if (!props.palace) return map

  const names = new Set<string>()
  for (const star of [
    ...props.palace.majorStars,
    ...props.palace.minorStars,
    ...props.palace.adjectiveStars,
  ]) {
    names.add(star.name)
  }

  for (const name of names) {
    if (isCatalogStar(name)) {
      const view = buildStarProfileView(name, props.palace.name)
      if (view) {
        map.set(name, formatStarProfileForTooltip(view))
        continue
      }
    }
    const core = getMajorStarProperties(name)
    if (core?.function) {
      map.set(name, { title: name, text: core.function })
    }
  }
  return map
})

function getStarHint(starName: string): StarHint | undefined {
  return starHintMap.value.get(starName)
}

const palaceHint = computed((): StarHint | null => {
  if (!props.palace) return null
  const view = buildPalaceProfileView(props.palace.name)
  if (view) return formatPalaceProfileForTooltip(view)
  return null
})

const isFlowYearPalace = computed(
  () => !!props.flowYearBranch && props.palace?.branch === props.flowYearBranch
)

const displayPalaceName = computed(() =>
  props.palace?.name.replace(/宫$/, '') ?? ''
)

const showFlowTags = computed(
  () =>
    isFlowYearPalace.value ||
    !!props.palace?.decadal ||
    (props.palace?.ages.length ?? 0) > 0
)

const ariaLabel = computed(() => {
  if (!props.palace) return ''
  const stars = props.palace.majorStars
    .map(s => `${s.name}${getStarBrightnessLabel(s) ? getStarBrightnessLabel(s) : ''}`)
    .join('、')
  return `${props.palace.name}，${props.palace.branch}宫，${stars || '无主星'}`
})

const getStarBrightnessLabel = (star: Star) => {
  if (!props.palace) return undefined
  return getBrightnessLabel(star.name, props.palace.index)
}

const formatMutagen = (m: Mutagen) => {
  const map: Record<Mutagen, string> = {
    lu: '禄', quan: '权', ke: '科', ji: '忌'
  }
  return map[m] || m
}

const getStarClass = (star: Star) => {
  const classes: string[] = []
  if (star.brightness) classes.push(`brightness-${star.brightness}`)
  if (star.mutagen) classes.push(`has-mutagen-${star.mutagen}`)
  return classes.join(' ')
}
</script>

<style scoped>
.palace-box {
  position: relative;
  z-index: 3;
  width: 100%;
  text-align: inherit;
  font: inherit;
  background: var(--color-bg-elevated);
  border: 1px solid var(--color-border-subtle);
  border-radius: var(--radius-sm);
  padding: 6px 8px 4px;
  display: flex;
  flex-direction: column;
  gap: 2px;
  cursor: pointer;
  min-height: 168px;
  overflow: hidden;
  transition:
    border-color var(--duration-normal) var(--ease-out),
    background var(--duration-normal) var(--ease-out),
    box-shadow var(--duration-normal) var(--ease-out);
}

.palace-box:focus-visible {
  box-shadow: var(--focus-ring);
}

.palace-box.is-selected {
  border-color: var(--color-primary);
  background: var(--color-primary-muted);
  box-shadow: 0 0 0 1px var(--color-primary-border);
}

.palace-box.is-sanfang {
  border-color: var(--color-accent-purple);
  background: rgba(157, 124, 216, 0.1);
}

.palace-box.is-duigong {
  border-color: var(--color-accent-cyan);
  background: rgba(56, 189, 248, 0.08);
}

.palace-box.is-flow-year {
  box-shadow: inset 0 0 0 1px rgba(167, 139, 250, 0.45);
}

/* ── 星曜区：主星左上、杂曜中、辅星右上 ── */
.stars-area {
  flex: 1;
  display: grid;
  grid-template-columns: minmax(0, 1.1fr) minmax(0, 0.9fr) minmax(0, 0.85fr);
  gap: 2px 4px;
  align-items: start;
  min-height: 88px;
}

.main-stars-col {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 3px;
}

.major-star-row {
  display: flex;
  align-items: center;
  gap: 3px;
  flex-wrap: wrap;
  line-height: 1.15;
}

.hint-trigger {
  cursor: help;
}

.hint-trigger.adj-star {
  font-size: 10px;
  line-height: 1.25;
  color: var(--color-text-muted);
  white-space: nowrap;
}

.hint-trigger.minor-star {
  font-size: 10px;
  line-height: 1.25;
  color: #94a3b8;
  white-space: nowrap;
  text-align: right;
}

.hint-trigger.palace-name {
  font-size: 15px;
  font-weight: 700;
  color: #f472b6;
  line-height: 1.1;
}

.hint-trigger.star-name {
  font-size: 13px;
  font-weight: 600;
  color: #e879a8;
}

.star-name {
  font-size: 13px;
  font-weight: 600;
  color: #e879a8;
}

.star-brightness {
  font-size: 11px;
  font-weight: 600;
  color: var(--color-text-secondary);
}

.mutagen-badge {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 16px;
  height: 16px;
  padding: 0 3px;
  border-radius: 3px;
  font-size: 10px;
  font-weight: 700;
  line-height: 1;
}

.mutagen-lu { background: #ea580c; color: #fff; }
.mutagen-quan { background: #2563eb; color: #fff; }
.mutagen-ke { background: #16a34a; color: #fff; }
.mutagen-ji { background: #1f2937; color: #fca5a5; border: 1px solid #ef4444; }

.brightness-miao .star-name,
.brightness-miao .hint-trigger.star-name { color: var(--color-star-miao); }
.brightness-wang .star-name,
.brightness-wang .hint-trigger.star-name { color: var(--color-star-wang); }
.brightness-li .star-name,
.brightness-li .hint-trigger.star-name { color: var(--color-star-li); }
.brightness-xian .star-name,
.brightness-xian .hint-trigger.star-name { color: var(--color-star-xian); }
.brightness-ji .star-name,
.brightness-ji .hint-trigger.star-name { color: var(--color-star-ji); }

.no-star {
  color: var(--color-text-muted);
  font-size: var(--text-sm);
}

.adj-stars-col,
.minor-stars-col {
  display: flex;
  flex-direction: column;
  gap: 1px;
}

.adj-stars-col {
  align-items: flex-start;
  padding-top: 1px;
}

.minor-stars-col {
  align-items: flex-end;
}

.adj-star {
  font-size: 10px;
  line-height: 1.25;
  color: var(--color-text-muted);
  white-space: nowrap;
}

.minor-star {
  font-size: 10px;
  line-height: 1.25;
  color: #94a3b8;
  white-space: nowrap;
  text-align: right;
}

/* ── 运限标签（顶部居中） ── */
.flow-tags {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 3px;
  min-height: 18px;
  margin: 1px 0;
}

.tag {
  font-size: 9px;
  font-weight: 600;
  padding: 1px 5px;
  border-radius: 3px;
  line-height: 1.3;
  white-space: nowrap;
}

.tag-year {
  background: rgba(167, 139, 250, 0.25);
  color: #c4b5fd;
  border: 1px solid rgba(167, 139, 250, 0.4);
}

.tag-decadal {
  background: rgba(56, 189, 248, 0.18);
  color: #7dd3fc;
  border: 1px solid rgba(56, 189, 248, 0.35);
}

.tag-age {
  background: rgba(236, 72, 153, 0.18);
  color: #f9a8d4;
  border: 1px solid rgba(236, 72, 153, 0.3);
}

/* ── 底部：宫名左、运限中、干支右 ── */
.palace-footer {
  display: grid;
  grid-template-columns: 1fr auto 1fr;
  align-items: end;
  gap: 4px;
  padding-top: 4px;
  border-top: 1px solid rgba(255, 255, 255, 0.04);
  margin-top: auto;
}

.footer-left {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}

.stage-row {
  display: flex;
  gap: 6px;
  font-size: 10px;
  color: var(--color-text-muted);
  line-height: 1.2;
}

.boshi {
  color: #a78bfa;
}

.changsheng {
  color: var(--color-text-muted);
}

.name-row {
  display: flex;
  align-items: center;
  gap: 4px;
  flex-wrap: wrap;
}

.palace-name {
  font-size: 15px;
  font-weight: 700;
  color: #f472b6;
  line-height: 1.1;
}

.marker {
  font-size: 9px;
  padding: 0 4px;
  border-radius: 3px;
  font-weight: 700;
  line-height: 1.5;
}

.marker.soul {
  background: var(--color-primary);
  color: var(--color-text-inverse);
}

.marker.body {
  background: var(--color-accent-cyan);
  color: var(--color-text-inverse);
}

.footer-center {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1px;
  text-align: center;
}

.limit-ages {
  font-size: 9px;
  color: var(--color-text-muted);
  font-variant-numeric: tabular-nums;
  line-height: 1.3;
  max-width: 120px;
  word-break: break-all;
}

.decadal-range {
  font-size: 11px;
  font-weight: 600;
  color: var(--color-text-secondary);
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}

.footer-right {
  display: flex;
  justify-content: flex-end;
  align-items: flex-end;
}

.stem-branch {
  writing-mode: vertical-rl;
  font-size: 12px;
  font-weight: 600;
  color: #4ade80;
  letter-spacing: 2px;
  line-height: 1;
  padding-bottom: 2px;
}
</style>

<style>
.palace-hint-popper.el-popper {
  max-width: 300px;
  padding: 0;
  border: 1px solid rgba(244, 114, 182, 0.35);
  background: rgba(15, 23, 42, 0.96);
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.45);
}

.palace-hint-popper .el-popper__arrow::before {
  background: rgba(15, 23, 42, 0.96);
  border-color: rgba(244, 114, 182, 0.35);
}

.hint-panel {
  padding: 10px 12px;
}

.hint-title {
  font-size: 13px;
  font-weight: 700;
  color: #f9a8d4;
  margin-bottom: 6px;
}

.hint-text {
  margin: 0;
  font-size: 12px;
  line-height: 1.55;
  color: #e2e8f0;
  white-space: pre-line;
}

.hint-source {
  margin: 8px 0 0;
  font-size: 11px;
  color: #94a3b8;
}
</style>
