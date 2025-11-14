<template>
  <span v-html="highlightedText"></span>
</template>

<script setup lang="ts">
import { computed } from 'vue'

const props = defineProps<{
  text: string
  keyword: string
}>()

const highlightedText = computed(() => {
  if (!props.keyword || !props.text) {
    return escapeHtml(props.text)
  }

  const keyword = props.keyword.trim()
  if (!keyword) {
    return escapeHtml(props.text)
  }

  const regex = new RegExp(`(${escapeRegex(keyword)})`, 'gi')
  const escapedText = escapeHtml(props.text)
  return escapedText.replace(regex, '<mark>$1</mark>')
})

const escapeHtml = (text: string) => {
  const div = document.createElement('div')
  div.textContent = text
  return div.innerHTML
}

const escapeRegex = (text: string) => {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}
</script>

<style scoped>
:deep(mark) {
  background-color: rgba(255, 235, 59, 0.4);
  padding: 0.1em 0.2em;
  border-radius: 0.2em;
  font-weight: 600;
}
</style>

