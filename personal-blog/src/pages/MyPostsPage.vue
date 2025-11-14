<template>
  <section>
    <header class="page-header">
      <div class="page-header__top">
        <div>
          <h1>我的文章</h1>
          <p class="page-subtitle">管理草稿与发布内容，随时更新你的博客。</p>
        </div>
        <RouterLink class="btn-new-post" to="/posts/new">
          + 写新文章
        </RouterLink>
      </div>
    </header>

    <div v-if="loading" class="state">正在加载文章...</div>
    <div v-else-if="errorMessage" class="state state--error">
      加载失败：{{ errorMessage }}
      <button class="retry" type="button" @click="fetchPosts">重试</button>
    </div>
    <PostList
      v-else-if="posts.length"
      :posts="posts"
      manage
      @deleted="handlePostDeleted"
    />
    <div v-else class="state">还没有文章，开始写下你的第一篇吧。</div>
  </section>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { RouterLink } from 'vue-router'
import { supabase } from '@/lib/supabaseClient'
import { useAuthStore } from '@/stores/auth'
import PostList from '@/components/PostList.vue'
import type { Post } from '@/types'

const { currentUser } = useAuthStore()

const posts = ref<Post[]>([])
const loading = ref(true)
const errorMessage = ref<string | null>(null)

const fetchPosts = async () => {
  if (!currentUser.value) {
    return
  }

  loading.value = true
  errorMessage.value = null

  try {
    const { data, error } = await supabase
      .from('posts')
      .select(
        `*,
        profiles ( id, username, full_name, avatar_url ),
        categories ( id, name )`
      )
      .eq('author_id', currentUser.value.id)
      .order('published_at', { ascending: false, nullsFirst: true })
      .order('created_at', { ascending: false })

    if (error) {
      console.error('Failed to fetch posts:', error)
      errorMessage.value = `加载失败: ${error.message}`
      posts.value = []
    } else {
      posts.value = data ?? []
    }
  } catch (err: any) {
    console.error('Unexpected error:', err)
    errorMessage.value = err?.message || '网络错误，请稍后重试'
    posts.value = []
  } finally {
    loading.value = false
  }
}

const handlePostDeleted = () => {
  fetchPosts()
}

onMounted(fetchPosts)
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

@media (max-width: 640px) {
  .page-header__top {
    flex-direction: column;
  }

  .btn-new-post {
    width: 100%;
    text-align: center;
  }
}
</style>
