<template>
  <ElTooltip
    placement="top"
    :show-after="260"
    :hide-after="80"
    :enterable="true"
    teleported
    popper-class="palace-hint-popper"
  >
    <template #content>
      <div class="hint-panel">
        <div class="hint-title">{{ title }}</div>
        <p class="hint-text">{{ text }}</p>
        <p v-if="source" class="hint-source">《{{ source }}》</p>
      </div>
    </template>
    <span :class="triggerClass" @click.stop>
      <slot />
    </span>
  </ElTooltip>
</template>

<script setup lang="ts">
import { ElTooltip } from 'element-plus'

defineProps<{
  title: string
  text: string
  source?: string
  triggerClass?: string
}>()
</script>
