<template>
  <div v-if="totalPages > 1" class="pagination">
    <button
      class="pagination-button"
      :disabled="currentPage === 1"
      @click="$emit('update:currentPage', currentPage - 1)"
    >
      ← 上一页
    </button>
    <div class="pagination-info">
      <span>第 {{ currentPage }} / {{ totalPages }} 页</span>
      <span class="pagination-total">共 {{ total }} 条</span>
    </div>
    <button
      class="pagination-button"
      :disabled="currentPage === totalPages"
      @click="$emit('update:currentPage', currentPage + 1)"
    >
      下一页 →
    </button>
  </div>
</template>

<script setup lang="ts">
defineProps<{
  currentPage: number
  totalPages: number
  total: number
}>()

defineEmits<{
  'update:currentPage': [page: number]
}>()
</script>

<style scoped>
.pagination {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 1rem;
  margin-top: 2rem;
  padding: 1.5rem;
  background-color: var(--color-surface);
  border-radius: 1rem;
  box-shadow: var(--shadow-sm);
}

.pagination-button {
  padding: 0.6rem 1.2rem;
  border-radius: 0.75rem;
  border: 1px solid var(--color-border);
  background-color: var(--color-background);
  color: var(--color-text);
  font-weight: 600;
  cursor: pointer;
  transition: background-color 0.2s ease, transform 0.2s ease;
}

.pagination-button:hover:not(:disabled) {
  background-color: var(--color-primary-soft);
  transform: translateY(-1px);
}

.pagination-button:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.pagination-info {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.25rem;
  font-size: 0.9rem;
  color: var(--color-text-muted);
}

.pagination-total {
  font-size: 0.8rem;
}

@media (max-width: 640px) {
  .pagination {
    flex-direction: column;
    gap: 1rem;
  }

  .pagination-button {
    width: 100%;
  }
}
</style>

