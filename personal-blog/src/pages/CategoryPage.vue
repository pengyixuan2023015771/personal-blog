<template>
  <section class="category-page">
    <div v-if="loading" class="state">正在加载分类文章...</div>
    <div v-else-if="errorMessage" class="state state--error">
      {{ errorMessage }}
      <button class="retry" type="button" @click="loadCategoryData">重试</button>
    </div>
    <template v-else-if="category">
      <header class="page-header">
        <RouterLink class="back-link" to="/categories">← 返回分类</RouterLink>
        <h1>{{ category.name }}</h1>
        <p v-if="category.description" class="page-subtitle">{{ category.description }}</p>
        <div class="category-stats">
          <span>{{ posts.length }} 篇文章</span>
        </div>
      </header>

      <div v-if="posts.length" class="posts-section">
        <PostList :posts="posts" />
      </div>
      <div v-else class="state">该分类下还没有文章。</div>
    </template>
    <div v-else class="state">未找到该分类。</div>
  </section>
</template>

<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import { RouterLink } from 'vue-router'
import { supabase } from '@/lib/supabaseClient'
import PostList from '@/components/PostList.vue'
import type { Category, Post } from '@/types'

const props = defineProps<{ id: string }>()

const category = ref<Category | null>(null)
const posts = ref<Post[]>([])
const loading = ref(true)
const errorMessage = ref<string | null>(null)

const loadCategoryData = async () => {
  loading.value = true
  errorMessage.value = null

  try {
    const categoryId = parseInt(props.id, 10)
    if (isNaN(categoryId)) {
      errorMessage.value = '无效的分类 ID'
      loading.value = false
      return
    }

    const [categoryResult, postsResult] = await Promise.all([
      supabase.from('categories').select('*').eq('id', categoryId).maybeSingle(),
      supabase
        .from('posts')
        .select(
          `*,
          profiles ( id, username, full_name, avatar_url ),
          categories ( id, name )`
        )
        .eq('category_id', categoryId)
        .eq('status', 'published')
        .order('published_at', { ascending: false, nullsFirst: false })
        .order('created_at', { ascending: false }),
    ])

    if (categoryResult.error) throw categoryResult.error
    if (postsResult.error) throw postsResult.error

    category.value = categoryResult.data
    posts.value = postsResult.data ?? []

    if (!category.value) {
      errorMessage.value = '未找到该分类'
    }
  } catch (err: any) {
    console.error('Failed to load category:', err)
    errorMessage.value = err?.message || '加载分类文章失败，请稍后重试'
    category.value = null
    posts.value = []
  } finally {
    loading.value = false
  }
}

watch(
  () => props.id,
  (newId) => {
    if (newId) {
      loadCategoryData()
    }
  }
)

onMounted(loadCategoryData)
</script>

<style scoped>
.category-page {
  display: grid;
  gap: 2rem;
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

.page-header {
  margin-bottom: 2rem;
}

.back-link {
  display: inline-block;
  margin-bottom: 1rem;
  color: var(--color-primary);
  text-decoration: none;
  font-weight: 600;
}

.back-link:hover {
  text-decoration: underline;
}

.page-header h1 {
  margin: 0.5rem 0;
  font-size: 2.1rem;
}

.page-subtitle {
  margin: 0.5rem 0;
  color: var(--color-text-muted);
}

.category-stats {
  margin-top: 1rem;
  font-weight: 600;
  color: var(--color-primary);
}

.posts-section {
  margin-top: 1rem;
}
</style>

