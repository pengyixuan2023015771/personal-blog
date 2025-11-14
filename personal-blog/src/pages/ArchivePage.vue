<template>
  <section class="archive-page">
    <header class="page-header">
      <h1>文章归档</h1>
      <p class="page-subtitle">按时间浏览所有已发布的文章。</p>
    </header>

    <div v-if="loading" class="state">正在加载归档...</div>
    <div v-else-if="errorMessage" class="state state--error">
      {{ errorMessage }}
      <button class="retry" type="button" @click="loadArchive">重试</button>
    </div>
    <template v-else>
      <div v-if="archiveGroups.length" class="archive-groups">
        <div v-for="group in archiveGroups" :key="group.key" class="archive-group">
          <h2 class="archive-year">{{ group.year }}</h2>
          <div v-for="monthGroup in group.months" :key="monthGroup.key" class="archive-month">
            <h3 class="archive-month-title">
              {{ monthGroup.monthName }}
              <span class="archive-count">({{ monthGroup.posts.length }} 篇)</span>
            </h3>
            <div class="archive-posts">
              <RouterLink
                v-for="post in monthGroup.posts"
                :key="post.id"
                class="archive-post-item"
                :to="{ name: 'post', params: { slug: post.slug } }"
              >
                <span class="archive-post-date">{{ formatDate(post.published_at!) }}</span>
                <span class="archive-post-title">{{ post.title }}</span>
                <span v-if="post.categories?.name" class="archive-post-category">
                  {{ post.categories.name }}
                </span>
              </RouterLink>
            </div>
          </div>
        </div>
      </div>
      <div v-else class="state">还没有已发布的文章。</div>
    </template>
  </section>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { RouterLink } from 'vue-router'
import { supabase } from '@/lib/supabaseClient'
import type { Post } from '@/types'

type MonthGroup = {
  key: string
  monthName: string
  posts: Post[]
}

type YearGroup = {
  key: string
  year: string
  months: MonthGroup[]
}

const archiveGroups = ref<YearGroup[]>([])
const loading = ref(true)
const errorMessage = ref<string | null>(null)

const monthNames = [
  '一月',
  '二月',
  '三月',
  '四月',
  '五月',
  '六月',
  '七月',
  '八月',
  '九月',
  '十月',
  '十一月',
  '十二月',
]

const loadArchive = async () => {
  loading.value = true
  errorMessage.value = null

  try {
    const { data, error } = await supabase
      .from('posts')
      .select(
        `id, title, slug, published_at, created_at,
         categories ( id, name )`
      )
      .eq('status', 'published')
      .order('published_at', { ascending: false, nullsFirst: false })

    if (error) throw error

    const posts = (data ?? []) as Post[]

    // 按年月分组
    const grouped = new Map<string, Map<string, Post[]>>()

    posts.forEach((post) => {
      if (!post.published_at) return

      const date = new Date(post.published_at)
      const year = date.getFullYear().toString()
      const month = (date.getMonth() + 1).toString().padStart(2, '0')
      const monthKey = `${year}-${month}`

      if (!grouped.has(year)) {
        grouped.set(year, new Map())
      }

      const yearMap = grouped.get(year)!
      if (!yearMap.has(monthKey)) {
        yearMap.set(monthKey, [])
      }

      yearMap.get(monthKey)!.push(post)
    })

    // 转换为数组格式
    const groups: YearGroup[] = Array.from(grouped.entries())
      .sort((a, b) => parseInt(b[0]) - parseInt(a[0])) // 按年份降序
      .map(([year, monthsMap]) => {
        const months: MonthGroup[] = Array.from(monthsMap.entries())
          .sort((a, b) => b[0].localeCompare(a[0])) // 按月份降序
          .map(([monthKey, posts]) => {
            const date = new Date(posts[0].published_at!)
            const monthIndex = date.getMonth()
            return {
              key: monthKey,
              monthName: monthNames[monthIndex],
              posts: posts.sort(
                (a, b) =>
                  new Date(b.published_at!).getTime() - new Date(a.published_at!).getTime()
              ),
            }
          })

        return {
          key: year,
          year,
          months,
        }
      })

    archiveGroups.value = groups
  } catch (err: any) {
    console.error('Failed to load archive:', err)
    errorMessage.value = err?.message || '加载归档失败，请稍后重试'
    archiveGroups.value = []
  } finally {
    loading.value = false
  }
}

const formatDate = (value: string) => {
  return new Intl.DateTimeFormat('zh-CN', {
    month: 'short',
    day: 'numeric',
  }).format(new Date(value))
}

onMounted(loadArchive)
</script>

<style scoped>
.archive-page {
  display: grid;
  gap: 2rem;
}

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

.archive-groups {
  display: grid;
  gap: 3rem;
}

.archive-group {
  display: grid;
  gap: 2rem;
}

.archive-year {
  margin: 0;
  font-size: 2rem;
  font-weight: 700;
  color: var(--color-primary);
  padding-bottom: 0.5rem;
  border-bottom: 2px solid var(--color-border);
}

.archive-month {
  display: grid;
  gap: 1rem;
}

.archive-month-title {
  margin: 0;
  font-size: 1.5rem;
  font-weight: 600;
  color: var(--color-text);
  display: flex;
  align-items: baseline;
  gap: 0.5rem;
}

.archive-count {
  font-size: 1rem;
  font-weight: 400;
  color: var(--color-text-muted);
}

.archive-posts {
  display: grid;
  gap: 0.75rem;
  margin-left: 1rem;
}

.archive-post-item {
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 0.75rem 1rem;
  border-radius: 0.5rem;
  background-color: var(--color-surface);
  text-decoration: none;
  color: inherit;
  transition: transform 0.2s ease, box-shadow 0.2s ease;
}

.archive-post-item:hover {
  transform: translateX(4px);
  box-shadow: var(--shadow-sm);
}

.archive-post-date {
  flex-shrink: 0;
  font-size: 0.875rem;
  color: var(--color-text-muted);
  min-width: 80px;
}

.archive-post-title {
  flex: 1;
  font-weight: 500;
  color: var(--color-text);
}

.archive-post-category {
  flex-shrink: 0;
  padding: 0.2rem 0.6rem;
  border-radius: 0.4rem;
  background-color: var(--color-primary-soft);
  color: var(--color-primary);
  font-size: 0.8rem;
  font-weight: 600;
}

@media (max-width: 640px) {
  .archive-post-item {
    flex-direction: column;
    align-items: flex-start;
    gap: 0.5rem;
  }

  .archive-post-date {
    min-width: auto;
  }
}
</style>

