<template>
  <div class="search-box">
    <input
      v-model="searchQuery"
      type="text"
      class="search-input"
      placeholder="搜索文章标题或内容..."
      @input="handleInput"
      @keyup.enter="handleSearch"
    />
    <button class="search-button" type="button" @click="handleSearch">
      🔍
    </button>
  </div>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'

const props = defineProps<{
  modelValue: string
}>()

const emit = defineEmits<{
  'update:modelValue': [value: string]
  search: [query: string]
}>()

const searchQuery = ref(props.modelValue)

watch(
  () => props.modelValue,
  (newValue) => {
    searchQuery.value = newValue
  }
)

const handleInput = () => {
  emit('update:modelValue', searchQuery.value)
}

const handleSearch = () => {
  emit('search', searchQuery.value.trim())
}
</script>

<style scoped>
.search-box {
  display: flex;
  gap: 0.5rem;
  margin-bottom: 2rem;
}

.search-input {
  flex: 1;
  padding: 0.75rem 1rem;
  border-radius: 0.75rem;
  border: 1px solid var(--color-border);
  background-color: var(--color-surface);
  font: inherit;
  font-size: 1rem;
}

.search-input:focus {
  outline: 2px solid var(--color-primary-soft);
  outline-offset: 1px;
}

.search-button {
  padding: 0.75rem 1.25rem;
  border-radius: 0.75rem;
  border: none;
  background-color: var(--color-primary);
  color: #fff;
  font-size: 1.25rem;
  cursor: pointer;
  transition: transform 0.2s ease, background-color 0.2s ease;
}

.search-button:hover {
  transform: translateY(-1px);
  background-color: rgba(99, 102, 241, 0.9);
}
</style>

