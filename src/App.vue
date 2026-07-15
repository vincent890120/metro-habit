<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { clearRecords, getRecord, listRecords, saveRecord } from './db'
import { habits } from './data/habits'
import type { DailyRecord, HabitDefinition, HabitId } from './types'
import { dateKey } from './utils/date'
import HabitCard from './components/HabitCard.vue'
import DetailSheet from './components/DetailSheet.vue'
import ProgressBar from './components/ProgressBar.vue'
import CalendarGrid from './components/CalendarGrid.vue'

type Tab = 'today' | 'calendar' | 'settings'

const activeTab = ref<Tab>('today')
const today = dateKey()
const record = ref<DailyRecord>({ date: today, values: {}, note: '', updatedAt: Date.now() })
const records = ref<DailyRecord[]>([])
const selectedHabit = ref<HabitDefinition | null>(null)
const toast = ref('')

const completeTaskCount = computed(() =>
  habits.filter(habit => (record.value.values[habit.id] ?? 0) >= habit.goal).length
)

const isTodayComplete = computed(() => completeTaskCount.value === habits.length)
const completedDates = computed(() =>
  records.value
    .filter(item => habits.every(habit => (item.values[habit.id] ?? 0) >= habit.goal))
    .map(item => item.date)
    .sort()
)

const yearCount = computed(() => Math.min(completedDates.value.length, 365))
const yearPercent = computed(() => (yearCount.value / 365) * 100)
const monthCount = computed(() => completedDates.value.filter(date => date.startsWith(today.slice(0, 7))).length)

const streak = computed(() => {
  const set = new Set(completedDates.value)
  const cursor = new Date()
  let count = 0
  if (!set.has(dateKey(cursor))) cursor.setDate(cursor.getDate() - 1)
  while (set.has(dateKey(cursor))) {
    count += 1
    cursor.setDate(cursor.getDate() - 1)
  }
  return count
})

async function refresh(): Promise<void> {
  record.value = await getRecord(today)
  records.value = await listRecords()
}

async function changeValue(id: HabitId, delta: number): Promise<void> {
  const habit = habits.find(item => item.id === id)
  if (!habit) return
  const current = record.value.values[id] ?? 0
  const nextValue = Math.max(0, Math.min(habit.goal, current + delta))

  try {
    await saveRecord({
      ...record.value,
      values: { ...record.value.values, [id]: nextValue }
    })
    await refresh()
    showToast(`${habit.name}：${nextValue} / ${habit.goal} ${habit.unit}`)
  } catch (error) {
    console.error('保存打卡记录失败', error)
    showToast('保存失败，请检查浏览器存储权限后重试')
  }
}

function showToast(message: string): void {
  toast.value = message
  window.setTimeout(() => {
    if (toast.value === message) toast.value = ''
  }, 1500)
}

async function exportData(): Promise<void> {
  const data = JSON.stringify({ version: 3, exportedAt: new Date().toISOString(), records: records.value }, null, 2)
  const blob = new Blob([data], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = `metro-habit-backup-${today}.json`
  anchor.click()
  URL.revokeObjectURL(url)
}

async function clearAll(): Promise<void> {
  if (!window.confirm('确定清空全部打卡数据吗？')) return
  await clearRecords()
  await refresh()
  showToast('全部数据已清空')
}

onMounted(refresh)
</script>

<template>
  <div class="app-shell">
    <header class="hero">
      <div>
        <span class="eyebrow">🚇 Metro Habit</span>
        <h1>每天进步一点</h1>
        <p>按真实训练过程逐组记录。全部达标后，自动计入当天完整打卡。</p>
      </div>
      <div class="date-box">
        <strong>{{ new Date().getDate() }}</strong>
        <span>{{ new Intl.DateTimeFormat('zh-CN', { month: 'long', weekday: 'long' }).format(new Date()) }}</span>
      </div>
    </header>

    <main v-if="activeTab === 'today'">
      <section class="card">
        <div class="year-goal">
          <div class="goal-head">
            <strong>🎯 一年目标</strong>
            <span>{{ yearCount }} / 365</span>
          </div>
          <ProgressBar :percent="yearPercent" />
          <div class="goal-foot">
            <span>已完成 {{ yearPercent < 1 && yearCount ? yearPercent.toFixed(1) : Math.round(yearPercent) }}%</span>
            <span>{{ yearCount >= 365 ? '目标已达成 🎉' : `还差 ${365 - yearCount} 天` }}</span>
          </div>
        </div>

        <div class="section-head">
          <div>
            <h2>今日任务</h2>
            <p>点击加号记录每一组训练</p>
          </div>
          <span class="chip">{{ completeTaskCount }} / {{ habits.length }}</span>
        </div>

        <div class="habit-list">
          <HabitCard
            v-for="habit in habits"
            :key="habit.id"
            :habit="habit"
            :value="record.values[habit.id] ?? 0"
            @increment="changeValue"
            @detail="selectedHabit = $event"
          />
        </div>

        <div v-if="isTodayComplete" class="complete-banner">🎉 今日训练全部完成，完整打卡 +1</div>
      </section>

      <section class="card">
        <div class="section-head compact">
          <div>
            <h2>当前数据</h2>
            <p>使用 IndexedDB 保存在当前浏览器</p>
          </div>
        </div>
        <div class="stats">
          <div><strong>{{ streak }}</strong><span>连续天数</span></div>
          <div><strong>{{ monthCount }}</strong><span>本月完成</span></div>
          <div><strong>{{ completedDates.length }}</strong><span>累计打卡</span></div>
        </div>
      </section>
    </main>

    <main v-else-if="activeTab === 'calendar'">
      <section class="card">
        <div class="section-head compact">
          <div>
            <h2>近 28 天</h2>
            <p>黄色代表部分完成，绿色代表全部完成</p>
          </div>
        </div>
        <CalendarGrid :records="records" :habits="habits" />
      </section>
    </main>

    <main v-else>
      <section class="card">
        <div class="section-head compact">
          <div>
            <h2>数据管理</h2>
            <p>支持导出 JSON 备份和清空本地数据</p>
          </div>
        </div>
        <div class="settings-actions">
          <button class="primary" @click="exportData">导出 JSON</button>
          <button class="danger" @click="clearAll">清空全部数据</button>
        </div>
      </section>
    </main>

    <nav class="bottom-nav">
      <button :class="{ active: activeTab === 'today' }" @click="activeTab = 'today'">🏠<br />今天</button>
      <button :class="{ active: activeTab === 'calendar' }" @click="activeTab = 'calendar'">📅<br />日历</button>
      <button :class="{ active: activeTab === 'settings' }" @click="activeTab = 'settings'">⚙️<br />设置</button>
    </nav>

    <DetailSheet :habit="selectedHabit" @close="selectedHabit = null" />
    <div v-if="toast" class="toast">{{ toast }}</div>
  </div>
</template>
