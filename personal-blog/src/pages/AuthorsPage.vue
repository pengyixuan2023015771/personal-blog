<template>
  <section class="authors">
    <header class="page-header">
      <h1>作者合集</h1>
      <p class="page-subtitle">探索不同创作者的灵感与故事。</p>
      <div class="page-stats" v-if="!loading && authors.length">
        <span>作者：{{ authors.length }}</span>
        <span>文章：{{ totalPosts }}</span>
      </div>
    </header>

    <div v-if="loading" class="state">正在加载作者...</div>
    <div v-else-if="errorMessage" class="state state--error">
      {{ errorMessage }}
      <button class="retry" type="button" @click="fetchAuthors">重试</button>
    </div>
    <div v-else-if="authors.length" class="author-grid">
      <RouterLink
        v-for="author in authors"
        :key="author.id"
        class="author-card"
        :to="{ name: 'author', params: { id: author.id } }"
      >
        <div class="author-avatar" :style="author.avatarStyle">
          <span v-if="!author.avatar_url">{{ author.initials }}</span>
          <img v-else :src="author.avatar_url" :alt="author.displayName" />
        </div>
        <div class="author-info">
          <h2>{{ author.displayName }}</h2>
          <p class="author-username">@{{ author.username }}</p>
          <p class="author-bio">{{ author.bio || '这位作者暂时没有留下简介。' }}</p>
          <p class="author-count">文章 {{ author.postsCount }}</p>
        </div>
      </RouterLink>
    </div>
    <div v-else class="state">还没有作者加入，快来成为第一位创作者吧。</div>
  </section>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { RouterLink } from 'vue-router'
import { supabase } from '@/lib/supabaseClient'
import type { Profile } from '@/types'

type AuthorSummary = Profile & {
  postsCount: number
  initials: string
  displayName: string
  avatarStyle: Record<string, string>
}

type RawAuthor = Profile & {
  posts: Array<{ count: number }>
}

const authors = ref<AuthorSummary[]>([])
const loading = ref(true)
const errorMessage = ref<string | null>(null)
const totalPosts = ref(0)

const buildAvatarStyle = (author: Profile) => {
  if (author.avatar_url) return {}
  return {
    background: 'linear-gradient(135deg, rgba(99,102,241,0.12), rgba(236,72,153,0.12))',
    color: 'var(--color-primary)',
  }
}

const fetchAuthors = async () => {
  loading.value = true
  errorMessage.value = null

  try {
    const { data, error } = await supabase
      .from('profiles')
      .select(
        `id, username, full_name, bio, avatar_url, created_at,
         posts ( count )`
      )
      .order('full_name', { ascending: true, nullsFirst: false })

    if (error) {
      console.error('Failed to fetch authors:', error)
      errorMessage.value = error.message
      authors.value = []
      totalPosts.value = 0
      return
    }

    const normalized = (data as RawAuthor[] | null)?.map((item) => {
      const displayName = item.full_name?.trim() || item.username
      const initials = displayName.slice(0, 2).toUpperCase()
      const postsCount = item.posts?.[0]?.count ?? 0
      return {
        ...item,
        postsCount,
        initials,
        displayName,
        avatarStyle: buildAvatarStyle(item),
      }
    })

    authors.value = normalized ?? []
    totalPosts.value = authors.value.reduce((sum, author) => sum + author.postsCount, 0)
  } catch (err: any) {
    console.error('Unexpected authors error:', err)
    errorMessage.value = err?.message || '加载作者列表时出错，请稍后重试'
    authors.value = []
    totalPosts.value = 0
  } finally {
    loading.value = false
  }
}

onMounted(fetchAuthors)
</script>

<style scoped>
.authors {
  display: grid;
  gap: 2rem;
}

.page-header {
  display: grid;
  gap: 0.75rem;
}

.page-header h1 {
  margin: 0;
  font-size: 2.2rem;
}

.page-subtitle {
  margin: 0;
  color: var(--color-text-muted);
}

.page-stats {
  display: flex;
  gap: 1rem;
  font-size: 0.95rem;
  color: var(--color-text-muted);
}

.state {
  padding: 2rem;
  text-align: center;
  background-color: var(--color-surface);
  border-radius: 1rem;
  box-shadow: var(--shadow-sm);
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

.author-grid {
  display: grid;
  gap: 1.5rem;
  grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
}

.author-card {
  display: grid;
  gap: 1rem;
  padding: 1.5rem;
  border-radius: 1rem;
  background-color: var(--color-surface);
  box-shadow: var(--shadow-sm);
  text-decoration: none;
  color: inherit;
  transition: transform 0.2s ease, box-shadow 0.2s ease;
}

.author-card:hover {
  transform: translateY(-2px);
  box-shadow: var(--shadow-md);
}

.author-avatar {
  width: 64px;
  height: 64px;
  border-radius: 50%;
  display: grid;
  place-items: center;
  font-weight: 700;
  font-size: 1.25rem;
  overflow: hidden;
}

.author-avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.author-info h2 {
  margin: 0;
  font-size: 1.35rem;
}

.author-username {
  margin: 0;
  color: var(--color-text-muted);
  font-size: 0.9rem;
}

.author-bio {
  margin: 0.75rem 0;
  color: var(--color-text-muted);
  line-height: 1.6;
  min-height: 3.2em;
}

.author-count {
  margin: 0;
  font-weight: 600;
  color: var(--color-primary);
}
</style>
