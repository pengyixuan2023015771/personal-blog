<template>
  <section>
    <header class="page-header">
      <div class="page-header__top">
        <div>
          <h1>最新文章</h1>
          <p class="page-subtitle">来自不同创作者的灵感合集，随时发现新的故事与实践。</p>
        </div>
        <RouterLink v-if="currentUser" class="btn-new-post" to="/posts/new">
          + 写新文章
        </RouterLink>
      </div>
    </header>

    <SearchBox v-model="searchQuery" @search="handleSearch" />

    <div class="filters-section">
      <div class="filter-group">
        <label class="filter-label">分类筛选：</label>
        <div class="filter-options">
          <button
            class="filter-btn"
            :class="{ active: selectedCategoryId === null }"
            @click="selectedCategoryId = null"
          >
            全部
          </button>
          <button
            v-for="category in categories"
            :key="category.id"
            class="filter-btn"
            :class="{ active: selectedCategoryId === category.id }"
            @click="selectedCategoryId = category.id"
          >
            {{ category.name }}
            <span class="filter-count">({{ category.postsCount }})</span>
          </button>
        </div>
      </div>

      <div v-if="tags.length" class="filter-group">
        <label class="filter-label">标签云：</label>
        <div class="tag-cloud">
          <RouterLink
            v-for="tag in tags"
            :key="tag.id"
            class="tag-item"
            :class="{ active: selectedTagId === tag.id }"
            :to="{ name: 'tag', params: { slug: tag.slug } }"
            @click.prevent="selectedTagId = tag.id"
          >
            {{ tag.name }}
            <span class="tag-count">({{ tag.postsCount }})</span>
          </RouterLink>
        </div>
      </div>
    </div>

    <div class="page-controls">
      <div class="page-size-selector">
        <label>
          每页显示：
          <select v-model="pageSize" @change="handlePageSizeChange">
            <option :value="5">5</option>
            <option :value="10">10</option>
            <option :value="20">20</option>
            <option :value="50">50</option>
          </select>
        </label>
      </div>
    </div>

    <div v-if="loading" class="state">正在加载文章...</div>
    <div v-else-if="errorMessage" class="state state--error">
      加载失败：{{ errorMessage }}
      <button class="retry" type="button" @click="fetchPosts">重试</button>
    </div>
    <template v-else>
      <PostList
        v-if="paginatedPosts.length"
        :posts="paginatedPosts"
        :search-keyword="searchQuery"
      />
      <div v-else class="state">
        <p v-if="searchQuery">没有找到包含"{{ searchQuery }}"的文章</p>
        <p v-else>首篇文章正在打磨中，敬请期待。</p>
      </div>
      <Pagination
        v-if="totalPages > 1"
        :current-page="currentPage"
        :total-pages="totalPages"
        :total="filteredPosts.length"
        @update:current-page="currentPage = $event"
      />
    </template>
  </section>
</template>

<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import { RouterLink } from 'vue-router'
import { supabase } from '@/lib/supabaseClient'
import { useAuthStore } from '@/stores/auth'
import SearchBox from '@/components/SearchBox.vue'
import PostList from '@/components/PostList.vue'
import Pagination from '@/components/Pagination.vue'
import type { Category, Post, Tag } from '@/types'

const { currentUser } = useAuthStore()

const posts = ref<Post[]>([])
const categories = ref<(Category & { postsCount: number })[]>([])
const tags = ref<(Tag & { postsCount: number })[]>([])
const loading = ref(true)
const errorMessage = ref<string | null>(null)
const searchQuery = ref('')
const selectedCategoryId = ref<number | null>(null)
const selectedTagId = ref<number | null>(null)
const currentPage = ref(1)
const pageSize = ref(10)

const fetchPosts = async () => {
  loading.value = true
  errorMessage.value = null

  try {
    let postIds: string[] | null = null

    // 如果选择了标签，先获取该标签下的文章 ID
    if (selectedTagId.value !== null) {
      const { data: postTagsData, error: postTagsError } = await supabase
        .from('post_tags')
        .select('post_id')
        .eq('tag_id', selectedTagId.value)

      if (postTagsError) throw postTagsError
      postIds = (postTagsData ?? []).map((pt) => pt.post_id)

      if (postIds.length === 0) {
        posts.value = []
        loading.value = false
        return
      }
    }

    let query = supabase
      .from('posts')
      .select(
        `*,
        profiles ( id, username, full_name, avatar_url ),
        categories ( id, name ),
        tags:post_tags ( tags ( id, name, slug ) )`
      )
      .eq('status', 'published') // 只显示已发布的文章

    if (selectedCategoryId.value !== null) {
      query = query.eq('category_id', selectedCategoryId.value)
    }

    if (postIds !== null) {
      query = query.in('id', postIds)
    }

    const { data, error } = await query
      .order('published_at', { ascending: false, nullsFirst: false })
      .order('created_at', { ascending: false })

    if (error) {
      console.error('Failed to fetch posts:', error)
      errorMessage.value = `加载失败: ${error.message}`
      posts.value = []
    } else {
      // 处理标签数据
      posts.value = (data ?? []).map((post: any) => ({
        ...post,
        tags: post.tags?.map((pt: any) => pt.tags).filter(Boolean) ?? [],
      }))
    }
  } catch (err: any) {
    console.error('Unexpected error:', err)
    errorMessage.value = err?.message || '网络错误，请稍后重试'
    posts.value = []
  } finally {
    loading.value = false
  }
}

const fetchCategories = async () => {
  try {
    const { data, error } = await supabase.from('categories').select('*').order('name', { ascending: true })

    if (error) {
      console.error('Failed to fetch categories:', error)
      return
    }

    const categoriesWithCount = await Promise.all(
      (data ?? []).map(async (category) => {
        const { count } = await supabase
          .from('posts')
          .select('*', { count: 'exact', head: true })
          .eq('category_id', category.id)
          .eq('status', 'published')

        return { ...category, postsCount: count ?? 0 }
      })
    )

    categories.value = categoriesWithCount
  } catch (err) {
    console.error('Failed to load categories:', err)
  }
}

const fetchTags = async () => {
  try {
    const { data, error } = await supabase.from('tags').select('*').order('name', { ascending: true })

    if (error) {
      console.error('Failed to fetch tags:', error)
      return
    }

    const tagsWithCount = await Promise.all(
      (data ?? []).map(async (tag) => {
        const { count } = await supabase
          .from('post_tags')
          .select('*', { count: 'exact', head: true })
          .eq('tag_id', tag.id)

        return { ...tag, postsCount: count ?? 0 }
      })
    )

    tags.value = tagsWithCount.filter((tag) => tag.postsCount > 0) // 只显示有文章的标签
  } catch (err) {
    console.error('Failed to load tags:', err)
  }
}

const filteredPosts = computed(() => {
  let result = posts.value

  // 搜索过滤
  if (searchQuery.value.trim()) {
    const keyword = searchQuery.value.toLowerCase()
    result = result.filter((post) => {
      const titleMatch = post.title.toLowerCase().includes(keyword)
      const contentMatch = post.content?.toLowerCase().includes(keyword) ?? false
      const excerptMatch = post.excerpt?.toLowerCase().includes(keyword) ?? false
      return titleMatch || contentMatch || excerptMatch
    })
  }

  return result
})

const totalPages = computed(() => {
  return Math.ceil(filteredPosts.value.length / pageSize.value)
})

const paginatedPosts = computed(() => {
  const start = (currentPage.value - 1) * pageSize.value
  const end = start + pageSize.value
  return filteredPosts.value.slice(start, end)
})

const handleSearch = (query: string) => {
  searchQuery.value = query
  currentPage.value = 1 // 搜索时重置到第一页
}

const handlePageSizeChange = () => {
  currentPage.value = 1 // 改变每页数量时重置到第一页
}

watch([selectedCategoryId, selectedTagId], () => {
  currentPage.value = 1
  fetchPosts()
})

watch(currentPage, () => {
  window.scrollTo({ top: 0, behavior: 'smooth' })
})

onMounted(async () => {
  await Promise.all([fetchPosts(), fetchCategories(), fetchTags()])
})
</script>

<style scoped>
.page-header {
  margin-bottom: 2rem;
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

.page-header__top {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 1rem;
}

.btn-new-post {
  padding: 0.6rem 1.2rem;
  border-radius: 999px;
  background-color: var(--color-primary);
  color: #fff;
  text-decoration: none;
  font-weight: 600;
  white-space: nowrap;
  transition: transform 0.2s ease, background-color 0.2s ease;
}

.btn-new-post:hover {
  transform: translateY(-1px);
  background-color: rgba(99, 102, 241, 0.9);
}

.page-controls {
  display: flex;
  justify-content: flex-end;
  margin-bottom: 1rem;
}

.page-size-selector {
  font-size: 0.9rem;
  color: var(--color-text-muted);
}

.page-size-selector select {
  margin-left: 0.5rem;
  padding: 0.4rem 0.8rem;
  border-radius: 0.5rem;
  border: 1px solid var(--color-border);
  background-color: var(--color-surface);
  color: var(--color-text);
  font: inherit;
}

.filters-section {
  display: grid;
  gap: 1.5rem;
  margin-bottom: 2rem;
  padding: 1.5rem;
  background-color: var(--color-surface);
  border-radius: 1rem;
  box-shadow: var(--shadow-sm);
}

.filter-group {
  display: grid;
  gap: 0.75rem;
}

.filter-label {
  font-weight: 600;
  color: var(--color-text);
  font-size: 0.9rem;
}

.filter-options {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}

.filter-btn {
  padding: 0.5rem 1rem;
  border-radius: 0.5rem;
  border: 1px solid var(--color-border);
  background-color: var(--color-background);
  color: var(--color-text);
  font: inherit;
  font-size: 0.9rem;
  cursor: pointer;
  transition: all 0.2s ease;
  display: flex;
  align-items: center;
  gap: 0.25rem;
}

.filter-btn:hover {
  background-color: var(--color-primary-soft);
  border-color: var(--color-primary);
}

.filter-btn.active {
  background-color: var(--color-primary);
  color: #fff;
  border-color: var(--color-primary);
}

.filter-count {
  font-size: 0.8rem;
  opacity: 0.8;
}

.tag-cloud {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}

.tag-item {
  padding: 0.4rem 0.8rem;
  border-radius: 999px;
  border: 1px solid var(--color-border);
  background-color: var(--color-background);
  color: var(--color-text);
  text-decoration: none;
  font-size: 0.85rem;
  transition: all 0.2s ease;
  display: flex;
  align-items: center;
  gap: 0.25rem;
}

.tag-item:hover {
  background-color: var(--color-primary-soft);
  border-color: var(--color-primary);
  color: var(--color-primary);
  transform: translateY(-1px);
}

.tag-item.active {
  background-color: var(--color-primary);
  color: #fff;
  border-color: var(--color-primary);
}

.tag-count {
  font-size: 0.75rem;
  opacity: 0.8;
}

@media (max-width: 640px) {
  .page-header__top {
    flex-direction: column;
  }

  .btn-new-post {
    width: 100%;
    text-align: center;
  }

  .filter-options,
  .tag-cloud {
    gap: 0.4rem;
  }

  .filter-btn,
  .tag-item {
    font-size: 0.8rem;
    padding: 0.4rem 0.8rem;
  }
}
</style>
