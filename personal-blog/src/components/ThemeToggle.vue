<template>
  <button class="theme-toggle" type="button" @click="toggleTheme" :title="theme === 'light' ? '切换到暗色模式' : '切换到亮色模式'">
    <span v-if="theme === 'light'">🌙</span>
    <span v-else>☀️</span>
  </button>
</template>

<script setup lang="ts">
import { useTheme } from '@/stores/theme'

const { theme, toggleTheme } = useTheme()
</script>

<style scoped>
.theme-toggle {
  padding: 0.5rem;
  border: 1px solid var(--color-border);
  background: var(--color-background);
  font-size: 1.1rem;
  cursor: pointer;
  border-radius: 0.5rem;
  transition: all 0.2s ease;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 2.5rem;
  height: 2.5rem;
}

.theme-toggle:hover {
  background-color: var(--color-surface);
  border-color: var(--color-primary);
  transform: scale(1.05);
}
</style>

