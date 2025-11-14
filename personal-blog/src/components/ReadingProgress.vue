<template>
  <div class="reading-progress" :style="{ width: `${progress}%` }"></div>
</template>

<script setup lang="ts">
import { onMounted, onUnmounted, ref } from 'vue'

const progress = ref(0)

const updateProgress = () => {
  const windowHeight = window.innerHeight
  const documentHeight = document.documentElement.scrollHeight
  const scrollTop = window.scrollY || document.documentElement.scrollTop
  const scrollableHeight = documentHeight - windowHeight
  const scrolled = scrollTop / scrollableHeight
  progress.value = Math.min(100, Math.max(0, scrolled * 100))
}

onMounted(() => {
  window.addEventListener('scroll', updateProgress)
  window.addEventListener('resize', updateProgress)
  updateProgress()
})

onUnmounted(() => {
  window.removeEventListener('scroll', updateProgress)
  window.removeEventListener('resize', updateProgress)
})
</script>

<style scoped>
.reading-progress {
  position: fixed;
  top: 0;
  left: 0;
  height: 3px;
  background: linear-gradient(90deg, var(--color-primary), rgba(99, 102, 241, 0.6));
  z-index: 9999;
  transition: width 0.1s ease;
  box-shadow: 0 2px 4px rgba(99, 102, 241, 0.3);
}
</style>

