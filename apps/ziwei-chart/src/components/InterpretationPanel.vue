<template>
  <section v-if="result" class="interpretation-panel" aria-label="命盘解读">
    <header class="panel-header">
      <div class="panel-title-row">
        <h2 class="panel-title">命盘解读</h2>
        <span class="school-badge">{{ schoolLabel }}</span>
      </div>
      <p class="panel-summary">{{ result.summary }}</p>
    </header>

    <div class="topic-tabs" role="tablist" aria-label="解读主题">
      <button
        v-for="tab in tabs"
        :key="tab.id"
        type="button"
        role="tab"
        class="topic-tab"
        :class="{ active: activeTab === tab.id }"
        :aria-selected="activeTab === tab.id"
        @click="activeTab = tab.id"
      >
        {{ tab.label }}
      </button>
    </div>

    <div class="panel-body" role="tabpanel">
      <template v-if="activeTab === 'overview'">
        <div v-for="section in overviewSections" :key="section.title" class="interp-section">
          <h3 class="section-title">{{ section.title }}</h3>
          <ul class="bullet-list">
            <li v-for="(bullet, i) in section.bullets" :key="i" class="bullet-item">
              <span>{{ bullet }}</span>
              <button
                v-if="section.evidence[i]?.ruleId"
                type="button"
                class="evidence-btn"
                :aria-expanded="expandedKey === `${section.title}-${i}`"
                @click="toggleEvidence(`${section.title}-${i}`)"
              >
                依据
              </button>
              <p
                v-if="expandedKey === `${section.title}-${i}` && section.evidence[i]"
                class="evidence-detail"
              >
                rule: {{ section.evidence[i].ruleId }}
                <template v-if="section.evidence[i].source"> · {{ section.evidence[i].source }}</template>
              </p>
            </li>
          </ul>
        </div>

        <div v-if="result.patterns.length" class="interp-section">
          <h3 class="section-title">格局</h3>
          <div class="pattern-cards">
            <article v-for="p in result.patterns" :key="p.id" class="pattern-card">
              <h4 class="pattern-name">{{ p.name }}</h4>
              <p class="pattern-text">{{ p.text }}</p>
            </article>
          </div>
        </div>

        <ul v-if="result.warnings.length" class="warnings">
          <li v-for="(w, i) in result.warnings" :key="i">{{ w }}</li>
        </ul>
      </template>

      <template v-else>
        <div v-if="topicSection" class="interp-section">
          <h3 class="section-title">{{ topicSection.title }}</h3>
          <ul class="bullet-list">
            <li v-for="(bullet, i) in topicSection.bullets" :key="i" class="bullet-item">
              <span>{{ bullet }}</span>
              <button
                v-if="topicSection.evidence[i]?.ruleId"
                type="button"
                class="evidence-btn"
                :aria-expanded="expandedKey === `topic-${i}`"
                @click="toggleEvidence(`topic-${i}`)"
              >
                依据
              </button>
              <p
                v-if="expandedKey === `topic-${i}` && topicSection.evidence[i]"
                class="evidence-detail"
              >
                rule: {{ topicSection.evidence[i].ruleId }}
              </p>
            </li>
          </ul>
        </div>
      </template>
    </div>

    <p class="disclaimer">以上内容仅供参考，不构成任何决策依据。</p>
  </section>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import type { InterpretationResult, SchoolId } from '@ziweidoushu/interpretation'

const props = defineProps<{
  result: InterpretationResult | null
}>()

const SCHOOL_LABELS: Record<SchoolId, string> = {
  sanhe: '三合派',
  feixing: '飞星派',
  lingdonglai: '令东来格局'
}

const tabs = [
  { id: 'overview', label: '综合' },
  { id: 'marriage', label: '感情' },
  { id: 'career', label: '事业' },
  { id: 'health', label: '健康' }
] as const

type TabId = (typeof tabs)[number]['id']

const activeTab = ref<TabId>('overview')
const expandedKey = ref<string | null>(null)

watch(
  () => props.result?.school,
  () => {
    activeTab.value = 'overview'
    expandedKey.value = null
  }
)

const schoolLabel = computed(() =>
  props.result ? SCHOOL_LABELS[props.result.school] : ''
)

const overviewSections = computed(() => {
  if (!props.result) return []
  const topicTitles = new Set(['感情婚姻', '事业', '健康'])
  return props.result.sections.filter((s) => !topicTitles.has(s.title))
})

const topicSection = computed(() => {
  if (!props.result) return null
  switch (activeTab.value) {
    case 'marriage':
      return props.result.sections.find((s) => s.title === '感情婚姻') ?? null
    case 'career':
      return props.result.sections.find((s) => s.title === '事业') ?? null
    case 'health':
      return props.result.sections.find((s) => s.title === '健康') ?? null
    default:
      return null
  }
})

function toggleEvidence(key: string) {
  expandedKey.value = expandedKey.value === key ? null : key
}
</script>

<style scoped>
.interpretation-panel {
  margin-top: var(--space-5);
  padding: var(--space-4);
  background: var(--color-bg-surface);
  border: 1px solid var(--color-border-subtle);
  border-radius: var(--radius-md);
}

.panel-header {
  margin-bottom: var(--space-4);
}

.panel-title-row {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  margin-bottom: var(--space-2);
}

.panel-title {
  margin: 0;
  font-family: var(--font-serif);
  font-size: var(--text-md);
  font-weight: 600;
  color: var(--color-text);
}

.school-badge {
  font-size: var(--text-xs);
  padding: 2px 8px;
  border-radius: var(--radius-sm);
  background: var(--color-primary-muted);
  color: var(--color-primary);
  border: 1px solid var(--color-primary-border);
}

.panel-summary {
  margin: 0;
  font-size: var(--text-sm);
  line-height: 1.6;
  color: var(--color-text-secondary);
}

.topic-tabs {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-2);
  margin-bottom: var(--space-4);
  padding-bottom: var(--space-3);
  border-bottom: 1px solid var(--color-border-subtle);
}

.topic-tab {
  min-height: 36px;
  padding: 0 var(--space-3);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-sm);
  background: var(--color-bg-muted);
  color: var(--color-text-muted);
  font-size: var(--text-sm);
  cursor: pointer;
  transition: background var(--duration-fast) var(--ease-out),
    color var(--duration-fast) var(--ease-out),
    border-color var(--duration-fast) var(--ease-out);
}

.topic-tab.active {
  background: var(--color-primary-muted);
  border-color: var(--color-primary-border);
  color: var(--color-primary);
  font-weight: 600;
}

.topic-tab:focus-visible {
  box-shadow: var(--focus-ring);
}

.interp-section {
  margin-bottom: var(--space-4);
}

.interp-section:last-child {
  margin-bottom: 0;
}

.section-title {
  margin: 0 0 var(--space-2);
  font-size: var(--text-sm);
  font-weight: 600;
  color: var(--color-text-secondary);
}

.bullet-list {
  margin: 0;
  padding-left: var(--space-4);
  list-style: disc;
}

.bullet-item {
  margin-bottom: var(--space-2);
  font-size: var(--text-sm);
  line-height: 1.55;
  color: var(--color-text);
}

.evidence-btn {
  margin-left: var(--space-2);
  padding: 0 6px;
  border: none;
  background: transparent;
  color: var(--color-primary);
  font-size: var(--text-xs);
  cursor: pointer;
  text-decoration: underline;
  text-underline-offset: 2px;
}

.evidence-detail {
  margin: var(--space-1) 0 0;
  padding: var(--space-2);
  font-size: var(--text-xs);
  color: var(--color-text-muted);
  background: var(--color-bg-muted);
  border-radius: var(--radius-sm);
  list-style: none;
}

.pattern-cards {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
}

.pattern-card {
  padding: var(--space-3);
  border: 1px solid var(--color-border-subtle);
  border-radius: var(--radius-sm);
  background: var(--color-bg-muted);
}

.pattern-name {
  margin: 0 0 4px;
  font-size: var(--text-sm);
  font-weight: 600;
  color: var(--color-primary);
}

.pattern-text {
  margin: 0;
  font-size: var(--text-sm);
  line-height: 1.5;
  color: var(--color-text-secondary);
}

.warnings {
  margin: var(--space-3) 0 0;
  padding-left: var(--space-4);
  font-size: var(--text-xs);
  color: var(--color-text-muted);
}

.disclaimer {
  margin: var(--space-4) 0 0;
  padding-top: var(--space-3);
  border-top: 1px solid var(--color-border-subtle);
  font-size: var(--text-xs);
  color: var(--color-text-muted);
  text-align: center;
}
</style>
