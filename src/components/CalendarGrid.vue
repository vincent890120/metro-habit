<script setup lang="ts">
import type { DailyRecord, HabitDefinition } from '../types'
import { dateKey, offsetDate } from '../utils/date'

const props = defineProps<{
  records: DailyRecord[]
  habits: HabitDefinition[]
}>()

function taskCount(day: string): number {
  const record = props.records.find(item => item.date === day)
  return props.habits.filter(habit => (record?.values[habit.id] ?? 0) >= habit.goal).length
}

const days = Array.from({ length: 28 }, (_, index) => {
  const date = offsetDate(index - 27)
  return { key: dateKey(date), label: `${date.getMonth() + 1}/${date.getDate()}` }
})
</script>

<template>
  <div class="calendar-grid">
    <div
      v-for="day in days"
      :key="day.key"
      class="calendar-day"
      :class="{
        today: day.key === dateKey(),
        partial: taskCount(day.key) > 0 && taskCount(day.key) < habits.length,
        full: taskCount(day.key) === habits.length
      }"
    >
      <strong>{{ day.label }}</strong>
      <span>{{ taskCount(day.key) }}/{{ habits.length }}</span>
    </div>
  </div>
</template>
