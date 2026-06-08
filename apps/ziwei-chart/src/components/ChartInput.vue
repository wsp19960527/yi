<template>
  <div class="chart-input">
    <!-- 日期类型 -->
    <div class="form-row">
      <label class="form-label">
        <span class="required">*</span>
        日期类型
      </label>
      <div class="type-toggle">
        <button 
          class="toggle-btn" 
          :class="{ active: dateType === 'solar' }"
          @click="dateType = 'solar'"
        >阳历</button>
        <button 
          class="toggle-btn" 
          :class="{ active: dateType === 'lunar' }"
          @click="dateType = 'lunar'"
        >农历</button>
      </div>
    </div>
    
    <!-- 生日 -->
    <div class="form-row">
      <label class="form-label">
        <span class="required">*</span>
        生日
        <span class="help-icon" title="格式：YYYYMMDD">?</span>
      </label>
      <input 
        v-model="birthDate"
        type="text"
        class="text-input"
        placeholder="19950624"
        maxlength="8"
      />
    </div>
    
    <!-- 时辰 -->
    <div class="form-row">
      <label class="form-label">
        <span class="required">*</span>
        时辰
      </label>
      <div class="select-wrapper">
        <select v-model="hourIndex" class="select-input">
          <option v-for="item in hourOptions" :key="item.value" :value="item.value">
            {{ item.label }}
          </option>
        </select>
      </div>
    </div>
    
    <!-- 性别 -->
    <div class="form-row">
      <label class="form-label">
        <span class="required">*</span>
        性别
      </label>
      <div class="gender-toggle">
        <label class="gender-option" :class="{ active: gender === '男' }">
          <input type="radio" v-model="gender" value="男" />
          <span class="radio-dot"></span>
          男
        </label>
        <label class="gender-option" :class="{ active: gender === '女' }">
          <input type="radio" v-model="gender" value="女" />
          <span class="radio-dot"></span>
          女
        </label>
      </div>
    </div>
    
    <!-- 名字 -->
    <div class="form-row">
      <label class="form-label">名字</label>
      <input v-model="name" type="text" class="text-input" placeholder="" />
    </div>
    
    <!-- 排盘按钮 -->
    <button class="submit-btn" :class="{ loading }" @click="handleSubmit">
      {{ loading ? '排盘中...' : '排 盘' }}
    </button>
    
    <!-- 快捷键 -->
    <div class="shortcuts">
      <div class="shortcut">
        <kbd>shift</kbd><span>+</span><kbd>L</kbd>
        <span class="desc">保存的星盘</span>
      </div>
      <div class="shortcut">
        <kbd>shift</kbd><span>+</span><kbd>F</kbd>
        <span class="desc">全屏/退出</span>
      </div>
      <div class="shortcut">
        <kbd>shift</kbd><span>+</span><kbd>P</kbd>
        <span class="desc">设置</span>
      </div>
      <div class="shortcut">
        <kbd>shift</kbd><span>+</span><kbd>D</kbd>
        <span class="desc">下载</span>
      </div>
      <div class="shortcut">
        <kbd>shift</kbd><span>+</span><kbd>S</kbd>
        <span class="desc">保存</span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'

const emit = defineEmits<{
  submit: [data: { date: Date; gender: '男' | '女' }]
}>()

defineProps<{ loading?: boolean }>()

const dateType = ref<'solar' | 'lunar'>('solar')
const birthDate = ref('19950624')
const hourIndex = ref(10)
const gender = ref<'男' | '女'>('男')
const name = ref('')

const hourOptions = [
  { value: 0, label: '早子时(00:00~01:00)' },
  { value: 1, label: '丑时(01:00~03:00)' },
  { value: 2, label: '寅时(03:00~05:00)' },
  { value: 3, label: '卯时(05:00~07:00)' },
  { value: 4, label: '辰时(07:00~09:00)' },
  { value: 5, label: '巳时(09:00~11:00)' },
  { value: 6, label: '午时(11:00~13:00)' },
  { value: 7, label: '未时(13:00~15:00)' },
  { value: 8, label: '申时(15:00~17:00)' },
  { value: 9, label: '酉时(17:00~19:00)' },
  { value: 10, label: '戌时(19:00~21:00)' },
  { value: 11, label: '亥时(21:00~23:00)' },
  { value: 12, label: '晚子时(23:00~00:00)' }
]

const handleSubmit = () => {
  const dateStr = birthDate.value
  if (dateStr.length !== 8) return
  
  const year = parseInt(dateStr.substring(0, 4))
  const month = parseInt(dateStr.substring(4, 6))
  const day = parseInt(dateStr.substring(6, 8))
  
  const hourMap: Record<number, number> = {
    0: 0, 1: 2, 2: 4, 3: 6, 4: 8, 5: 10,
    6: 12, 7: 14, 8: 16, 9: 18, 10: 20, 11: 22, 12: 23
  }
  
  const hour = hourMap[hourIndex.value] ?? 12
  const birthDateObj = new Date(year, month - 1, day, hour, 0, 0)
  
  emit('submit', { date: birthDateObj, gender: gender.value })
}
</script>

<style scoped>
.chart-input {
  padding: 20px;
}

.form-row {
  margin-bottom: 16px;
}

.form-label {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 13px;
  color: #e0e0e0;
  margin-bottom: 8px;
}

.required {
  color: #ff4d4f;
}

.help-icon {
  width: 16px;
  height: 16px;
  background: #333;
  border-radius: 50%;
  font-size: 11px;
  color: #888;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: help;
}

/* 日期类型切换 */
.type-toggle {
  display: flex;
  background: #1a1a1a;
  border-radius: 6px;
  padding: 3px;
  border: 1px solid #333;
}

.toggle-btn {
  flex: 1;
  padding: 8px 16px;
  border: none;
  background: transparent;
  color: #888;
  font-size: 13px;
  border-radius: 4px;
  cursor: pointer;
  transition: all 0.2s;
}

.toggle-btn.active {
  background: #6366f1;
  color: #fff;
}

/* 输入框 */
.text-input, .select-input {
  width: 100%;
  padding: 10px 12px;
  background: #1a1a1a;
  border: 1px solid #333;
  border-radius: 6px;
  color: #e0e0e0;
  font-size: 14px;
  outline: none;
}

.text-input:focus, .select-input:focus {
  border-color: #6366f1;
}

.select-wrapper {
  position: relative;
}

.select-wrapper::after {
  content: '▼';
  position: absolute;
  right: 12px;
  top: 50%;
  transform: translateY(-50%);
  color: #666;
  font-size: 10px;
  pointer-events: none;
}

.select-input {
  appearance: none;
  padding-right: 30px;
}

/* 性别选择 */
.gender-toggle {
  display: flex;
  gap: 16px;
}

.gender-option {
  display: flex;
  align-items: center;
  gap: 8px;
  color: #888;
  font-size: 14px;
  cursor: pointer;
}

.gender-option input {
  display: none;
}

.radio-dot {
  width: 16px;
  height: 16px;
  border: 2px solid #555;
  border-radius: 50%;
  position: relative;
}

.gender-option.active .radio-dot {
  border-color: #6366f1;
  background: #6366f1;
}

.gender-option.active .radio-dot::after {
  content: '';
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  width: 6px;
  height: 6px;
  background: #fff;
  border-radius: 50%;
}

.gender-option.active {
  color: #e0e0e0;
}

/* 排盘按钮 */
.submit-btn {
  width: 100%;
  padding: 12px;
  margin-top: 8px;
  background: #6366f1;
  border: none;
  border-radius: 6px;
  color: #fff;
  font-size: 15px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
}

.submit-btn:hover {
  background: #818cf8;
}

/* 快捷键 */
.shortcuts {
  margin-top: 24px;
  padding-top: 16px;
  border-top: 1px solid #222;
}

.shortcut {
  display: flex;
  align-items: center;
  gap: 6px;
  margin-bottom: 8px;
  font-size: 12px;
  color: #666;
}

kbd {
  padding: 3px 8px;
  background: #2a2a2a;
  border-radius: 4px;
  font-family: monospace;
  font-size: 11px;
  color: #999;
}

.shortcut span:not(kbd) {
  color: #444;
}

.desc {
  margin-left: 8px;
  color: #555;
}
</style>
