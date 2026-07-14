<script setup lang="ts">
import type { HabitDefinition } from '../types'
import ProgressBar from './ProgressBar.vue'

const props = defineProps<{
  habit: HabitDefinition
  value: number
}>()

const emit = defineEmits<{
  increment: [id: HabitDefinition['id'], amount: number]
  detail: [habit: HabitDefinition]
}>()
</script>

<template>
  <article class="habit-card" :class="{ done: value >= habit.goal }" @click="emit('detail', habit)">
    <div class="habit-head">
      <div>
        <div class="habit-title">
          {{ habit.name }}
          <span class="tag">{{ habit.scene }}</span>
        </div>
        <p>{{ habit.summary }}</p>
      </div>
      <span v-if="value >= habit.goal" class="done-badge">已完成</span>
    </div>

    <div class="habit-progress">
      <strong>{{ value }} / {{ habit.goal }} {{ habit.unit }}</strong>
      <span>{{ Math.round((value / habit.goal) * 100) }}%</span>
    </div>
    <ProgressBar :percent="(value / habit.goal) * 100" />

    <div class="habit-actions" @click.stop>
      <button class="primary" @click="emit('increment', habit.id, habit.step)">+{{ habit.step }} {{ habit.unit }}</button>
      <button @click="emit('increment', habit.id, habit.goal)">直接完成</button>
      <button class="danger" @click="emit('increment', habit.id, -habit.step)">撤销一步</button>
    </div>

    <div class="detail-link">点击卡片查看详细动作说明 →</div>
  </article>
</template>
