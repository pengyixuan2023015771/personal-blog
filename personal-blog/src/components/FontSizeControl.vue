<template>
  <div class="font-size-control">
    <button
      class="font-size-btn"
      :class="{ active: fontSize === 'small' }"
      type="button"
      @click="setFontSize('small')"
      title="小号字体"
    >
      A
    </button>
    <button
      class="font-size-btn"
      :class="{ active: fontSize === 'medium' }"
      type="button"
      @click="setFontSize('medium')"
      title="中号字体"
    >
      A
    </button>
    <button
      class="font-size-btn font-size-btn--large"
      :class="{ active: fontSize === 'large' }"
      type="button"
      @click="setFontSize('large')"
      title="大号字体"
    >
      A
    </button>
  </div>
</template>

<script setup lang="ts">
import { useTheme } from '@/stores/theme'

const { fontSize, setFontSize } = useTheme()
</script>

<style scoped>
.font-size-control {
  display: flex;
  gap: 0.25rem;
  align-items: center;
  padding: 0.25rem;
  border-radius: 0.5rem;
  background-color: var(--color-background);
  border: 1px solid var(--color-border);
}

.font-size-btn {
  padding: 0.35rem 0.5rem;
  border: none;
  background-color: transparent;
  color: var(--color-text-muted);
  font-size: 0.875rem;
  font-weight: 600;
  cursor: pointer;
  border-radius: 0.375rem;
  transition: all 0.2s ease;
  min-width: 2rem;
  display: flex;
  align-items: center;
  justify-content: center;
}

.font-size-btn:hover {
  background-color: var(--color-surface);
  color: var(--color-text);
}

.font-size-btn.active {
  background-color: var(--color-primary);
  color: #fff;
}

.font-size-btn--large {
  font-size: 1rem;
}
</style>

