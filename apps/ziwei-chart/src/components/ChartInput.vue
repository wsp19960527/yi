<template>
  <div class="chart-input">
    <h2 class="panel-title">出生信息</h2>

    <div class="form-row">
      <span class="form-label" id="date-type-label">
        <span class="required" aria-hidden="true">*</span>
        日期类型
      </span>
      <div class="type-toggle" role="group" aria-labelledby="date-type-label">
        <button type="button" class="toggle-btn" :class="{ active: dateType === 'solar' }"
          :aria-pressed="dateType === 'solar'" @click="dateType = 'solar'">
          阳历
        </button>
        <button type="button" class="toggle-btn" :class="{ active: dateType === 'lunar' }"
          :aria-pressed="dateType === 'lunar'" @click="dateType = 'lunar'">
          农历
        </button>
      </div>
      <p v-if="dateType === 'lunar'" class="field-hint">输入农历年月日，格式 YYYYMMDD</p>
    </div>

    <div v-if="dateType === 'lunar'" class="form-row">
      <label class="leap-option">
        <input v-model="isLeapMonth" type="checkbox" />
        <span>闰月</span>
      </label>
      <p class="field-hint">若生于闰月请勾选，例如闰五月</p>
    </div>

    <div class="form-row">
      <label class="form-label" for="birth-date">
        <span class="required" aria-hidden="true">*</span>
        生日
      </label>
      <input id="birth-date" v-model="birthDate" type="text" inputmode="numeric" class="text-input"
        :class="{ 'has-error': dateError }" placeholder="19950624" maxlength="8"
        aria-describedby="birth-date-hint birth-date-error" :aria-invalid="!!dateError" @blur="validateDate" />
      <p id="birth-date-hint" class="field-hint">
        {{ dateType === 'lunar' ? '农历 YYYYMMDD，例如 19980918 表示农历九月十八' : '阳历 YYYYMMDD，例如 19950624' }}
      </p>
      <p v-if="dateError" id="birth-date-error" class="field-error" role="alert">{{ dateError }}</p>
    </div>

    <div class="form-row">
      <label class="form-label" for="birth-hour">时辰</label>
      <div class="select-wrapper">
        <select id="birth-hour" v-model="hourIndex" class="select-input">
          <option v-for="item in hourOptions" :key="item.value" :value="item.value">
            {{ item.label }}
          </option>
        </select>
      </div>
    </div>

    <div class="form-row">
      <span class="form-label" id="gender-label">
        <span class="required" aria-hidden="true">*</span>
        性别
      </span>
      <div class="gender-toggle" role="radiogroup" aria-labelledby="gender-label">
        <label class="gender-option" :class="{ active: gender === '男' }">
          <input type="radio" v-model="gender" value="男" />
          <span class="radio-dot" aria-hidden="true"></span>
          男
        </label>
        <label class="gender-option" :class="{ active: gender === '女' }">
          <input type="radio" v-model="gender" value="女" />
          <span class="radio-dot" aria-hidden="true"></span>
          女
        </label>
      </div>
    </div>

    <div class="form-row">
      <label class="form-label" for="interpret-school">解盘流派</label>
      <div class="select-wrapper">
        <select id="interpret-school" v-model="interpretSchool" class="select-input"
          aria-describedby="interpret-school-hint">
          <option value="sanhe">三合派</option>
          <option value="feixing">飞星派</option>
          <option value="lingdonglai">令东来格局</option>
        </select>
      </div>
      <p id="interpret-school-hint" class="field-hint">切换流派将重新生成解读，同一页面仅展示一种流派</p>
    </div>

    <div class="form-row">
      <label class="form-label" for="flow-year">流年</label>
      <input id="flow-year" v-model.number="flowYear" type="number" class="text-input" min="1900" max="2100"
        aria-describedby="flow-year-hint" @change="emitFlowYear" />
      <p id="flow-year-hint" class="field-hint">查看该年流年所在宫位（默认当前年）</p>
    </div>

    <button type="button" class="submit-btn" :disabled="loading" :aria-busy="loading" @click="handleSubmit">
      <span v-if="loading" class="spinner" aria-hidden="true"></span>
      {{ loading ? '排盘中…' : '开始排盘' }}
    </button>

    <div class="tips" aria-label="使用提示">
      <p class="tips-title">使用提示</p>
      <ul class="tips-list">
        <li>点击宫位可查看星曜详情</li>
        <li>宫内显示主星亮度（庙旺利陷等）与小限虚岁</li>
        <li>调整「流年」年份可标记流年所在宫位</li>
        <li>不确定时辰时可多试几个时辰对照</li>
      </ul>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'
import {
  resolveBirthDate,
  validateLunarYmd,
  validateSolarYmd,
  type BirthCalendar
} from '@ziweidoushu/core'
import type { SchoolId } from '@ziweidoushu/interpretation'

const emit = defineEmits<{
  submit: [data: { date: Date; gender: '男' | '女'; flowYear: number; calendar: BirthCalendar }]
  'update:flowYear': [year: number]
  'update:interpretSchool': [school: SchoolId]
}>()

const props = defineProps<{
  loading?: boolean
  interpretSchool?: SchoolId
}>()

const interpretSchool = ref<SchoolId>(props.interpretSchool ?? 'sanhe')

watch(
  () => props.interpretSchool,
  (v) => {
    if (v) interpretSchool.value = v
  }
)

watch(interpretSchool, (v) => emit('update:interpretSchool', v))

const dateType = ref<BirthCalendar>('lunar')
const birthDate = ref('19980918')
const isLeapMonth = ref(false)
const hourIndex = ref(10)
const gender = ref<'男' | '女'>('女')
const flowYear = ref(new Date().getFullYear())
const dateError = ref('')

const emitFlowYear = () => {
  if (flowYear.value >= 1900 && flowYear.value <= 2100) {
    emit('update:flowYear', flowYear.value)
  }
}

const hourOptions = [
  { value: 0, label: '早子时 (00:00–01:00)' },
  { value: 1, label: '丑时 (01:00–03:00)' },
  { value: 2, label: '寅时 (03:00–05:00)' },
  { value: 3, label: '卯时 (05:00–07:00)' },
  { value: 4, label: '辰时 (07:00–09:00)' },
  { value: 5, label: '巳时 (09:00–11:00)' },
  { value: 6, label: '午时 (11:00–13:00)' },
  { value: 7, label: '未时 (13:00–15:00)' },
  { value: 8, label: '申时 (15:00–17:00)' },
  { value: 9, label: '酉时 (17:00–19:00)' },
  { value: 10, label: '戌时 (19:00–21:00)' },
  { value: 11, label: '亥时 (21:00–23:00)' },
  { value: 12, label: '晚子时 (23:00–00:00)' }
]

function validateDate(): boolean {
  const dateStr = birthDate.value.trim()
  if (dateStr.length !== 8 || !/^\d{8}$/.test(dateStr)) {
    dateError.value = '请输入 8 位数字，格式 YYYYMMDD'
    return false
  }

  const year = parseInt(dateStr.substring(0, 4), 10)
  const month = parseInt(dateStr.substring(4, 6), 10)
  const day = parseInt(dateStr.substring(6, 8), 10)

  const valid =
    dateType.value === 'lunar'
      ? validateLunarYmd(year, month, day, isLeapMonth.value)
      : validateSolarYmd(year, month, day)

  if (!valid) {
    dateError.value =
      dateType.value === 'lunar'
        ? isLeapMonth.value
          ? '农历闰月日期无效，请检查年月日'
          : '农历日期无效，请检查年月日'
        : '阳历日期无效，请检查年月日'
    return false
  }

  dateError.value = ''
  return true
}

const handleSubmit = () => {
  if (!validateDate()) return

  const dateStr = birthDate.value.trim()
  const year = parseInt(dateStr.substring(0, 4), 10)
  const month = parseInt(dateStr.substring(4, 6), 10)
  const day = parseInt(dateStr.substring(6, 8), 10)

  const hourMap: Record<number, number> = {
    0: 0, 1: 2, 2: 4, 3: 6, 4: 8, 5: 10,
    6: 12, 7: 14, 8: 16, 9: 18, 10: 20, 11: 22, 12: 23
  }

  const hour = hourMap[hourIndex.value] ?? 12

  try {
    const date = resolveBirthDate({
      calendar: dateType.value,
      year,
      month,
      day,
      hour,
      isLeapMonth: isLeapMonth.value
    })
    emit('update:flowYear', flowYear.value)
    emit('submit', {
      date,
      gender: gender.value,
      flowYear: flowYear.value,
      calendar: dateType.value
    })
  } catch {
    dateError.value = '日期转换失败，请检查输入'
  }
}
</script>

<style scoped>
.chart-input {
  padding: var(--space-5);
}

.panel-title {
  margin: 0 0 var(--space-5);
  font-family: var(--font-serif);
  font-size: var(--text-md);
  font-weight: 600;
  color: var(--color-text);
}

.form-row {
  margin-bottom: var(--space-4);
}

.form-label {
  display: flex;
  align-items: center;
  gap: var(--space-1);
  font-size: var(--text-sm);
  font-weight: 500;
  color: var(--color-text-secondary);
  margin-bottom: var(--space-2);
}

.required {
  color: var(--color-error);
}

.field-hint {
  margin: var(--space-1) 0 0;
  font-size: var(--text-xs);
  color: var(--color-text-muted);
}

.field-error {
  margin: var(--space-1) 0 0;
  font-size: var(--text-xs);
  color: var(--color-error);
}

.leap-option {
  display: inline-flex;
  align-items: center;
  gap: var(--space-2);
  min-height: 36px;
  color: var(--color-text-secondary);
  font-size: var(--text-sm);
  cursor: pointer;
}

.leap-option input {
  width: 16px;
  height: 16px;
  accent-color: var(--color-primary);
}

.type-toggle {
  display: flex;
  background: var(--color-bg-muted);
  border-radius: var(--radius-sm);
  padding: 3px;
  border: 1px solid var(--color-border);
}

.toggle-btn {
  flex: 1;
  min-height: 44px;
  padding: var(--space-2) var(--space-4);
  border: none;
  background: transparent;
  color: var(--color-text-muted);
  font-size: var(--text-sm);
  border-radius: calc(var(--radius-sm) - 2px);
  cursor: pointer;
  transition: background var(--duration-fast) var(--ease-out),
    color var(--duration-fast) var(--ease-out);
}

.toggle-btn.active {
  background: var(--color-primary);
  color: var(--color-text-inverse);
  font-weight: 500;
}

.toggle-btn:focus-visible {
  box-shadow: var(--focus-ring);
}

.text-input,
.select-input {
  width: 100%;
  min-height: 44px;
  padding: 10px var(--space-3);
  background: var(--color-bg-muted);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-sm);
  color: var(--color-text);
  font-size: var(--text-base);
  outline: none;
  transition: border-color var(--duration-fast) var(--ease-out);
}

.text-input:focus,
.select-input:focus {
  border-color: var(--color-primary);
  box-shadow: var(--focus-ring);
}

.text-input.has-error {
  border-color: var(--color-error);
}

.select-wrapper {
  position: relative;
}

.select-wrapper::after {
  content: '';
  position: absolute;
  right: 14px;
  top: 50%;
  transform: translateY(-50%);
  border: 5px solid transparent;
  border-top-color: var(--color-text-muted);
  pointer-events: none;
}

.select-input {
  appearance: none;
  padding-right: 36px;
  cursor: pointer;
}

.gender-toggle {
  display: flex;
  gap: var(--space-4);
}

.gender-option {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  min-height: 44px;
  padding: 0 var(--space-2);
  color: var(--color-text-muted);
  font-size: var(--text-base);
  cursor: pointer;
  border-radius: var(--radius-sm);
  transition: color var(--duration-fast) var(--ease-out);
}

.gender-option input {
  position: absolute;
  opacity: 0;
  width: 0;
  height: 0;
}

.radio-dot {
  width: 18px;
  height: 18px;
  border: 2px solid var(--color-border);
  border-radius: 50%;
  position: relative;
  flex-shrink: 0;
  transition: border-color var(--duration-fast) var(--ease-out),
    background var(--duration-fast) var(--ease-out);
}

.gender-option.active {
  color: var(--color-text);
}

.gender-option.active .radio-dot {
  border-color: var(--color-primary);
  background: var(--color-primary);
}

.gender-option.active .radio-dot::after {
  content: '';
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  width: 6px;
  height: 6px;
  background: var(--color-text-inverse);
  border-radius: 50%;
}

.gender-option:focus-within {
  box-shadow: var(--focus-ring);
}

.submit-btn {
  width: 100%;
  min-height: 48px;
  margin-top: var(--space-2);
  display: flex;
  align-items: center;
  justify-content: center;
  gap: var(--space-2);
  background: var(--color-primary);
  border: none;
  border-radius: var(--radius-sm);
  color: var(--color-text-inverse);
  font-size: var(--text-md);
  font-weight: 600;
  cursor: pointer;
  transition: background var(--duration-fast) var(--ease-out),
    opacity var(--duration-fast) var(--ease-out),
    transform var(--duration-fast) var(--ease-out);
}

.submit-btn:hover:not(:disabled) {
  background: var(--color-primary-hover);
}

.submit-btn:active:not(:disabled) {
  transform: scale(0.98);
}

.submit-btn:disabled {
  opacity: 0.55;
  cursor: not-allowed;
}

.submit-btn:focus-visible {
  box-shadow: var(--focus-ring);
}

.spinner {
  width: 16px;
  height: 16px;
  border: 2px solid rgba(10, 12, 16, 0.2);
  border-top-color: var(--color-text-inverse);
  border-radius: 50%;
  animation: spin 0.7s linear infinite;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

@media (prefers-reduced-motion: reduce) {
  .spinner {
    animation: none;
    opacity: 0.6;
  }
}

.tips {
  margin-top: var(--space-6);
  padding-top: var(--space-4);
  border-top: 1px solid var(--color-border-subtle);
}

.tips-title {
  margin: 0 0 var(--space-2);
  font-size: var(--text-xs);
  font-weight: 600;
  color: var(--color-text-muted);
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

.tips-list {
  margin: 0;
  padding-left: var(--space-4);
  font-size: var(--text-xs);
  color: var(--color-text-muted);
  line-height: 1.7;
}
</style>
