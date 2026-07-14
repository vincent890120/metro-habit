<script setup lang="ts">
defineProps<{ percent: number }>()
</script>

<template>
  <div class="progress-track">
    <div class="progress-fill" :style="{ width: `${Math.min(100, Math.max(0, percent))}%` }"></div>
  </div>
</template>
