<template>
  <section class="categories-page">
    <header class="page-header">
      <h1>文章分类</h1>
      <p class="page-subtitle">按分类浏览文章，发现感兴趣的主题。</p>
    </header>

    <div v-if="loading" class="state">正在加载分类...</div>
    <div v-else-if="errorMessage" class="state state--error">
      {{ errorMessage }}
      <button class="retry" type="button" @click="loadCategories">重试</button>
    </div>
    <template v-else>
      <div v-if="categories.length" class="categories-grid">
        <RouterLink
          v-for="category in categories"
          :key="category.id"
          class="category-card"
          :to="{ name: 'category', params: { id: category.id } }"
        >
          <h2>{{ category.name }}</h2>
          <p v-if="category.description">{{ category.description }}</p>
          <p v-else class="category-no-desc">该分类暂时没有描述。</p>
          <div class="category-count">
            <span>{{ category.postsCount || 0 }}</span>
            <span>篇文章</span>
          </div>
        </RouterLink>
      </div>
      <div v-else class="state">还没有分类，快来创建第一个吧。</div>
    </template>
  </section>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { RouterLink } from 'vue-router'
import { supabase } from '@/lib/supabaseClient'
import type { Category } from '@/types'

type CategoryWithCount = Category & {
  postsCount: number
}

const categories = ref<CategoryWithCount[]>([])
const loading = ref(true)
const errorMessage = ref<string | null>(null)

const loadCategories = async () => {
  loading.value = true
  errorMessage.value = null

  try {
    const { data: categoriesData, error: categoriesError } = await supabase
      .from('categories')
      .select('*')
      .order('name', { ascending: true })

    if (categoriesError) throw categoriesError

    // 获取每个分类的文章数量
    const categoriesWithCount = await Promise.all(
      (categoriesData ?? []).map(async (category) => {
        const { count, error } = await supabase
          .from('posts')
          .select('*', { count: 'exact', head: true })
          .eq('category_id', category.id)
          .eq('status', 'published')

        if (error) {
          console.error(`Failed to count posts for category ${category.id}:`, error)
          return { ...category, postsCount: 0 }
        }

        return { ...category, postsCount: count ?? 0 }
      })
    )

    categories.value = categoriesWithCount
  } catch (err: any) {
    console.error('Failed to load categories:', err)
    errorMessage.value = err?.message || '加载分类失败，请稍后重试'
    categories.value = []
  } finally {
    loading.value = false
  }
}

onMounted(loadCategories)
</script>

<style scoped>
.categories-page {
  display: grid;
  gap: 2rem;
}

.page-header {
  margin-bottom: 1rem;
}

.page-header h1 {
  margin-bottom: 0.5rem;
  font-size: 2.1rem;
}

.page-subtitle {
  margin: 0;
  color: var(--color-text-muted);
}

.state {
  padding: 2rem;
  text-align: center;
  background-color: var(--color-surface);
  border-radius: 1rem;
  box-shadow: var(--shadow-sm);
  color: var(--color-text-muted);
}

.state--error {
  color: var(--color-error);
}

.retry {
  margin-top: 1rem;
  padding: 0.5rem 1rem;
  border-radius: 999px;
  border: none;
  background-color: var(--color-primary);
  color: #fff;
  cursor: pointer;
}

.categories-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 1.5rem;
}

.category-card {
  padding: 1.5rem;
  border-radius: 1rem;
  background-color: var(--color-surface);
  box-shadow: var(--shadow-sm);
  text-decoration: none;
  color: inherit;
  transition: transform 0.2s ease, box-shadow 0.2s ease;
  display: grid;
  gap: 0.75rem;
}

.category-card:hover {
  transform: translateY(-2px);
  box-shadow: var(--shadow-md);
}

.category-card h2 {
  margin: 0;
  font-size: 1.5rem;
  color: var(--color-primary);
}

.category-card p {
  margin: 0;
  line-height: 1.6;
  color: var(--color-text-muted);
}

.category-no-desc {
  font-style: italic;
  opacity: 0.7;
}

.category-count {
  margin-top: 0.5rem;
  padding-top: 0.75rem;
  border-top: 1px solid var(--color-border);
  display: flex;
  align-items: baseline;
  gap: 0.5rem;
  font-weight: 600;
}

.category-count span:first-child {
  font-size: 1.5rem;
  color: var(--color-primary);
}

.category-count span:last-child {
  font-size: 0.9rem;
  color: var(--color-text-muted);
}

@media (max-width: 640px) {
  .categories-grid {
    grid-template-columns: 1fr;
  }
}
</style>

