<template>
  <section class="stats-page">
    <header class="page-header">
      <h1>数据统计</h1>
      <p class="page-subtitle">查看博客的数据统计和热门内容。</p>
    </header>

    <div v-if="loading" class="state">正在加载统计数据...</div>
    <div v-else-if="errorMessage" class="state state--error">
      {{ errorMessage }}
      <button class="retry" type="button" @click="loadStats">重试</button>
    </div>
    <template v-else>
      <!-- 总体统计 -->
      <section class="stats-section">
        <h2>总体统计</h2>
        <div class="stats-grid">
          <div class="stat-card">
            <div class="stat-card__icon">📝</div>
            <div class="stat-card__content">
              <div class="stat-card__value">{{ stats.totalPosts }}</div>
              <div class="stat-card__label">总文章数</div>
              <div class="stat-card__breakdown">
                <span>已发布：{{ stats.publishedPosts }}</span>
                <span>草稿：{{ stats.draftPosts }}</span>
                <span>私密：{{ stats.privatePosts }}</span>
              </div>
            </div>
          </div>
          <div class="stat-card">
            <div class="stat-card__icon">💬</div>
            <div class="stat-card__content">
              <div class="stat-card__value">{{ stats.totalComments }}</div>
              <div class="stat-card__label">总评论数</div>
            </div>
          </div>
          <div class="stat-card">
            <div class="stat-card__icon">👁️</div>
            <div class="stat-card__content">
              <div class="stat-card__value">{{ stats.totalViews }}</div>
              <div class="stat-card__label">总访问量</div>
            </div>
          </div>
          <div class="stat-card">
            <div class="stat-card__icon">👤</div>
            <div class="stat-card__content">
              <div class="stat-card__value">{{ stats.totalAuthors }}</div>
              <div class="stat-card__label">作者数</div>
            </div>
          </div>
        </div>
      </section>

      <!-- 热门文章 -->
      <section class="stats-section">
        <h2>热门文章排行</h2>
        <div v-if="popularPosts.length" class="popular-posts">
          <article
            v-for="(post, index) in popularPosts"
            :key="post.id"
            class="popular-post-item"
          >
            <div class="popular-post__rank">{{ index + 1 }}</div>
            <div class="popular-post__content">
              <RouterLink class="popular-post__title" :to="{ name: 'post', params: { slug: post.slug } }">
                {{ post.title }}
              </RouterLink>
              <div class="popular-post__meta">
                <span>👁️ {{ post.view_count || 0 }} 次访问</span>
                <span>💬 {{ post.comment_count || 0 }} 条评论</span>
                <span v-if="post.profiles">
                  👤 {{ post.profiles.full_name?.trim() || post.profiles.username }}
                </span>
              </div>
            </div>
          </article>
        </div>
        <div v-else class="state">还没有访问数据。</div>
      </section>

      <!-- 最近访问 -->
      <section class="stats-section">
        <h2>最近访问趋势</h2>
        <div class="recent-views">
          <div v-for="day in recentViews" :key="day.date" class="view-day">
            <div class="view-day__date">{{ formatDate(day.date) }}</div>
            <div class="view-day__count">{{ day.count }} 次访问</div>
          </div>
        </div>
      </section>
    </template>
  </section>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { RouterLink } from 'vue-router'
import { supabase } from '@/lib/supabaseClient'
import type { Post } from '@/types'

const loading = ref(true)
const errorMessage = ref<string | null>(null)

const stats = ref({
  totalPosts: 0,
  publishedPosts: 0,
  draftPosts: 0,
  privatePosts: 0,
  totalComments: 0,
  totalViews: 0,
  totalAuthors: 0,
})

const popularPosts = ref<Array<Post & { view_count: number; comment_count: number }>>([])
const recentViews = ref<Array<{ date: string; count: number }>>([])

const loadStats = async () => {
  loading.value = true
  errorMessage.value = null

  try {
    // 加载文章统计
    const [postsResult, commentsResult, viewsResult, authorsResult] = await Promise.all([
      supabase.from('posts').select('id, status', { count: 'exact' }),
      supabase.from('comments').select('id', { count: 'exact', head: true }),
      supabase.from('post_views').select('id', { count: 'exact', head: true }),
      supabase.from('profiles').select('id', { count: 'exact', head: true }),
    ])

    if (postsResult.error) throw postsResult.error
    if (commentsResult.error) throw commentsResult.error
    if (viewsResult.error) throw viewsResult.error
    if (authorsResult.error) throw authorsResult.error

    const posts = postsResult.data ?? []
    const publishedPosts = posts.filter((p) => p.status === 'published').length
    const draftPosts = posts.filter((p) => p.status === 'draft').length
    const privatePosts = posts.filter((p) => p.status === 'private').length

    stats.value = {
      totalPosts: postsResult.count ?? posts.length,
      publishedPosts,
      draftPosts,
      privatePosts,
      totalComments: commentsResult.count ?? 0,
      totalViews: viewsResult.count ?? 0,
      totalAuthors: authorsResult.count ?? 0,
    }

    // 加载热门文章
    const { data: viewsData, error: viewsError } = await supabase
      .from('post_views')
      .select('post_id')
      .order('viewed_at', { ascending: false })
      .limit(1000)

    if (viewsError) throw viewsError

    // 统计每篇文章的访问量
    const viewCounts = new Map<string, number>()
    viewsData?.forEach((view) => {
      viewCounts.set(view.post_id, (viewCounts.get(view.post_id) || 0) + 1)
    })

    // 获取文章详情和评论数
    const postIds = Array.from(viewCounts.keys())
    if (postIds.length > 0) {
      const { data: postsData, error: postsError } = await supabase
        .from('posts')
        .select(
          `*,
          profiles ( id, username, full_name, avatar_url ),
          categories ( id, name )`
        )
        .in('id', postIds)
        .eq('status', 'published')
        .limit(10)

      if (postsError) throw postsError

      // 获取每篇文章的评论数
      const postsWithStats = await Promise.all(
        (postsData ?? []).map(async (post) => {
          const { count } = await supabase
            .from('comments')
            .select('*', { count: 'exact', head: true })
            .eq('post_id', post.id)

          return {
            ...post,
            view_count: viewCounts.get(post.id) || 0,
            comment_count: count ?? 0,
          }
        })
      )

      popularPosts.value = postsWithStats.sort((a, b) => b.view_count - a.view_count).slice(0, 10)
    }

    // 加载最近访问趋势（最近7天）
    const sevenDaysAgo = new Date()
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7)

    const { data: recentViewsData, error: recentViewsError } = await supabase
      .from('post_views')
      .select('viewed_at')
      .gte('viewed_at', sevenDaysAgo.toISOString())

    if (recentViewsError) throw recentViewsError

    // 按日期分组统计
    const dailyCounts = new Map<string, number>()
    recentViewsData?.forEach((view) => {
      const date = new Date(view.viewed_at).toISOString().split('T')[0]
      dailyCounts.set(date, (dailyCounts.get(date) || 0) + 1)
    })

    recentViews.value = Array.from(dailyCounts.entries())
      .map(([date, count]) => ({ date, count }))
      .sort((a, b) => b.date.localeCompare(a.date))
      .slice(0, 7)
  } catch (err: any) {
    console.error('Failed to load stats:', err)
    errorMessage.value = err?.message || '加载统计数据失败，请稍后重试'
  } finally {
    loading.value = false
  }
}

const formatDate = (value: string) => {
  const date = new Date(value)
  return new Intl.DateTimeFormat('zh-CN', {
    month: 'short',
    day: 'numeric',
  }).format(date)
}

onMounted(loadStats)
</script>

<style scoped>
.stats-page {
  display: grid;
  gap: 2.5rem;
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

.stats-section {
  display: grid;
  gap: 1.5rem;
}

.stats-section h2 {
  margin: 0;
  font-size: 1.5rem;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 1.5rem;
}

.stat-card {
  display: flex;
  gap: 1rem;
  padding: 1.5rem;
  border-radius: 1rem;
  background-color: var(--color-surface);
  box-shadow: var(--shadow-sm);
}

.stat-card__icon {
  font-size: 2.5rem;
  line-height: 1;
}

.stat-card__content {
  flex: 1;
  display: grid;
  gap: 0.5rem;
}

.stat-card__value {
  font-size: 2rem;
  font-weight: 700;
  color: var(--color-primary);
}

.stat-card__label {
  font-size: 0.9rem;
  color: var(--color-text-muted);
  font-weight: 500;
}

.stat-card__breakdown {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
  margin-top: 0.5rem;
  padding-top: 0.5rem;
  border-top: 1px solid var(--color-border);
  font-size: 0.8rem;
  color: var(--color-text-muted);
}

.popular-posts {
  display: grid;
  gap: 1rem;
}

.popular-post-item {
  display: flex;
  gap: 1rem;
  padding: 1rem 1.5rem;
  border-radius: 0.75rem;
  background-color: var(--color-surface);
  box-shadow: var(--shadow-sm);
  transition: transform 0.2s ease, box-shadow 0.2s ease;
}

.popular-post-item:hover {
  transform: translateY(-2px);
  box-shadow: var(--shadow-md);
}

.popular-post__rank {
  flex-shrink: 0;
  width: 2.5rem;
  height: 2.5rem;
  display: grid;
  place-items: center;
  border-radius: 50%;
  background-color: var(--color-primary);
  color: #fff;
  font-weight: 700;
  font-size: 1.1rem;
}

.popular-post__content {
  flex: 1;
  display: grid;
  gap: 0.5rem;
}

.popular-post__title {
  font-size: 1.1rem;
  font-weight: 600;
  color: var(--color-text);
  text-decoration: none;
}

.popular-post__title:hover {
  color: var(--color-primary);
  text-decoration: underline;
}

.popular-post__meta {
  display: flex;
  gap: 1rem;
  flex-wrap: wrap;
  font-size: 0.85rem;
  color: var(--color-text-muted);
}

.recent-views {
  display: grid;
  gap: 0.75rem;
}

.view-day {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0.75rem 1rem;
  border-radius: 0.5rem;
  background-color: var(--color-surface);
}

.view-day__date {
  font-weight: 500;
  color: var(--color-text);
}

.view-day__count {
  font-weight: 600;
  color: var(--color-primary);
}

@media (max-width: 640px) {
  .stats-grid {
    grid-template-columns: 1fr;
  }

  .popular-post__meta {
    flex-direction: column;
    gap: 0.25rem;
  }
}
</style>

