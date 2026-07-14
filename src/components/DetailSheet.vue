<script setup lang="ts">
import type { HabitDefinition } from '../types'

defineProps<{ habit: HabitDefinition | null }>()
defineEmits<{ close: [] }>()
</script>

<template>
  <div v-if="habit" class="modal-mask" @click.self="$emit('close')">
    <section class="sheet">
      <header class="sheet-head">
        <div>
          <h2>{{ habit.name }}</h2>
          <p>推荐场景：{{ habit.scene }} ｜ 今日目标：{{ habit.goal }} {{ habit.unit }}</p>
        </div>
        <button class="close" @click="$emit('close')">×</button>
      </header>

      <div class="detail-block">
        <h3>动作说明</h3>
        <div class="info-box">{{ habit.detail.intro }}</div>
      </div>

      <div class="detail-block">
        <h3>怎么做</h3>
        <ol>
          <li v-for="step in habit.detail.steps" :key="step">{{ step }}</li>
        </ol>
      </div>

      <div class="detail-block">
        <h3>正确感觉</h3>
        <div class="info-box good">✅ {{ habit.detail.feeling }}</div>
      </div>

      <div class="detail-block">
        <h3>常见错误与提醒</h3>
        <div class="info-box warning">⚠️ {{ habit.detail.warning }}</div>
      </div>

      <button class="primary full" @click="$emit('close')">知道了</button>
    </section>
  </div>
</template>
