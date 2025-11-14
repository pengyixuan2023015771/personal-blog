<template>
  <section class="about">
    <header class="hero">
      <h1>关于本站</h1>
      <p class="hero__subtitle">
        这是一个面向开发者与创作者的开放博客，记录代码实践、写作灵感与生活故事。欢迎阅读、评论，也欢迎成为新的作者。
      </p>
    </header>

    <div v-if="loading" class="state">正在加载站点数据...</div>
    <div v-else-if="errorMessage" class="state state--error">
      {{ errorMessage }}
      <button class="retry" type="button" @click="loadAboutData">重试</button>
    </div>
    <template v-else>
      <section class="about-stats">
        <div class="stat-card">
          <span class="stat-card__value">{{ stats.posts }}</span>
          <span class="stat-card__label">公开文章</span>
        </div>
        <div class="stat-card">
          <span class="stat-card__value">{{ stats.authors }}</span>
          <span class="stat-card__label">活跃作者</span>
        </div>
        <div class="stat-card">
          <span class="stat-card__value">{{ categories.length }}</span>
          <span class="stat-card__label">主题分类</span>
        </div>
      </section>

      <section v-if="featuredAuthor" class="feature">
        <div class="feature__avatar" :style="featuredAuthorAvatarStyle">
          <span v-if="!featuredAuthor.avatar_url">{{ featuredAuthorInitials }}</span>
          <img v-else :src="featuredAuthor.avatar_url" :alt="featuredAuthorName" />
        </div>
        <div class="feature__content">
          <p class="feature__badge">本月推荐作者</p>
          <h2>{{ featuredAuthorName }}</h2>
          <p class="feature__bio">{{ featuredAuthor.bio || '这位作者正在创作更多内容，敬请期待。' }}</p>
          <div class="feature__meta">
            <span>文章 {{ featuredAuthor.postsCount }}</span>
            <RouterLink :to="{ name: 'author', params: { id: featuredAuthor.id } }">查看个人主页 →</RouterLink>
          </div>
        </div>
      </section>

      <section v-if="categories.length" class="category-section">
        <header class="section-header">
          <h2>正在讨论的主题</h2>
          <p>这些分类来自站内作者最常更新的领域。</p>
        </header>
        <div class="category-grid">
          <article v-for="category in categories" :key="category.id" class="category-card">
            <h3>{{ category.name }}</h3>
            <p>{{ category.description || '该分类暂时没有描述。' }}</p>
          </article>
        </div>
      </section>

      <section v-if="latestPosts.length" class="latest-section">
        <header class="section-header">
          <h2>最近更新</h2>
          <p>最新发布的公开文章，点击即可阅读全文。</p>
        </header>
        <div class="latest-grid">
          <article v-for="post in latestPosts" :key="post.id" class="latest-card">
            <RouterLink class="latest-card__link" :to="{ name: 'post', params: { slug: post.slug } }">
              <h3>{{ post.title }}</h3>
              <p class="latest-card__meta">
                <span>{{ formatDate(post.published_at ?? post.created_at) }}</span>
                <span>•</span>
                <span>{{ post.profiles?.full_name?.trim() || post.profiles?.username || '匿名作者' }}</span>
              </p>
              <p v-if="post.excerpt" class="latest-card__excerpt">{{ post.excerpt }}</p>
            </RouterLink>
          </article>
        </div>
      </section>
    </template>
  </section>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { RouterLink } from 'vue-router'
import { supabase } from '@/lib/supabaseClient'
import type { Category, Post, Profile } from '@/types'

type AuthorSummary = Profile & {
  postsCount: number
}

type RawAuthor = Profile & {
  posts: Array<{ count: number }>
}

const categories = ref<Category[]>([])
const latestPosts = ref<Post[]>([])
const stats = ref({ authors: 0, posts: 0 })
const featuredAuthor = ref<AuthorSummary | null>(null)
const loading = ref(true)
const errorMessage = ref<string | null>(null)

const loadAboutData = async () => {
  loading.value = true
  errorMessage.value = null

  try {
    const [authorsResult, categoriesResult, postsResult] = await Promise.all([
      supabase
        .from('profiles')
        .select(
          `id, username, full_name, bio, avatar_url, created_at,
           posts ( count )`
        ),
      supabase.from('categories').select('*').order('created_at', { ascending: true }),
      supabase
        .from('posts')
                .select(
                  `id, title, slug, excerpt, created_at, published_at,
                   profiles ( id, username, full_name )`,
                  { count: 'exact' }
                )
                .eq('status', 'published')
                .order('published_at', { ascending: false, nullsFirst: false })
        .order('created_at', { ascending: false })
        .limit(6),
    ])

    if (authorsResult.error) throw authorsResult.error
    if (categoriesResult.error) throw categoriesResult.error
    if (postsResult.error) throw postsResult.error

    const normalizedAuthors = (authorsResult.data as RawAuthor[] | null)?.map((item) => ({
      ...item,
      postsCount: item.posts?.[0]?.count ?? 0,
    }))

    const sortedAuthors = [...(normalizedAuthors ?? [])].sort((a, b) => b.postsCount - a.postsCount)

    stats.value = {
      authors: normalizedAuthors?.length ?? 0,
      posts: postsResult.count ?? postsResult.data?.length ?? 0,
    }

    categories.value = categoriesResult.data ?? []
    latestPosts.value = postsResult.data ?? []
    featuredAuthor.value = sortedAuthors.find((author) => author.postsCount > 0) || sortedAuthors[0] || null
  } catch (err: any) {
    console.error('Failed to load about data:', err)
    errorMessage.value = err?.message || '加载站点数据失败，请稍后重试'
    categories.value = []
    latestPosts.value = []
    stats.value = { authors: 0, posts: 0 }
    featuredAuthor.value = null
  } finally {
    loading.value = false
  }
}

onMounted(loadAboutData)

const formatDate = (value: string | null) => {
  if (!value) return '草稿'
  return new Intl.DateTimeFormat('zh-CN', { dateStyle: 'medium' }).format(new Date(value))
}

const featuredAuthorName = computed(() =>
  featuredAuthor.value?.full_name?.trim() || featuredAuthor.value?.username || '作者'
)

const featuredAuthorInitials = computed(() => featuredAuthorName.value.slice(0, 2).toUpperCase())

const featuredAuthorAvatarStyle = computed(() => {
  if (featuredAuthor.value?.avatar_url) return {}
  return {
    background: 'linear-gradient(135deg, rgba(99,102,241,0.12), rgba(236,72,153,0.12))',
    color: 'var(--color-primary)',
  }
})
</script>

<style scoped>
.about {
  display: grid;
  gap: 2.5rem;
}

.hero {
  display: grid;
  gap: 1rem;
}

.hero h1 {
  margin: 0;
  font-size: 2.4rem;
}

.hero__subtitle {
  margin: 0;
  color: var(--color-text-muted);
  line-height: 1.8;
}

.state {
  padding: 2rem;
  text-align: center;
  background-color: var(--color-surface);
  border-radius: 1.25rem;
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

.about-stats {
  display: grid;
  gap: 1rem;
  grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
}

.stat-card {
  padding: 1.5rem;
  border-radius: 1.25rem;
  background: rgba(99, 102, 241, 0.08);
  display: grid;
  gap: 0.5rem;
  justify-items: center;
  text-align: center;
}

.stat-card__value {
  font-size: 2rem;
  font-weight: 700;
}

.stat-card__label {
  color: var(--color-text-muted);
  font-size: 0.9rem;
}

.feature {
  display: grid;
  gap: 1.5rem;
  padding: 2rem;
  border-radius: 1.5rem;
  background-color: var(--color-surface);
  box-shadow: var(--shadow-sm);
  align-items: center;
  grid-template-columns: auto minmax(0, 1fr);
}

.feature__avatar {
  width: 110px;
  height: 110px;
  border-radius: 50%;
  display: grid;
  place-items: center;
  font-size: 2rem;
  font-weight: 700;
  overflow: hidden;
}

.feature__avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.feature__content {
  display: grid;
  gap: 0.75rem;
}

.feature__badge {
  margin: 0;
  color: var(--color-primary);
  font-weight: 600;
  letter-spacing: 0.05em;
}

.feature__content h2 {
  margin: 0;
  font-size: 1.9rem;
}

.feature__bio {
  margin: 0;
  color: var(--color-text-muted);
  line-height: 1.6;
}

.feature__meta {
  display: flex;
  flex-wrap: wrap;
  gap: 1rem;
  align-items: center;
}

.feature__meta a {
  color: var(--color-primary);
  font-weight: 600;
  text-decoration: none;
}

.section-header {
  display: grid;
  gap: 0.5rem;
}

.section-header h2 {
  margin: 0;
  font-size: 1.75rem;
}

.section-header p {
  margin: 0;
  color: var(--color-text-muted);
}

.category-grid {
  display: grid;
  gap: 1.25rem;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
}

.category-card {
  padding: 1.5rem;
  border-radius: 1.25rem;
  background-color: var(--color-surface);
  box-shadow: var(--shadow-sm);
  display: grid;
  gap: 0.75rem;
}

.category-card h3 {
  margin: 0;
}

.category-card p {
  margin: 0;
  color: var(--color-text-muted);
  line-height: 1.6;
}

.latest-section {
  display: grid;
  gap: 1.5rem;
}

.latest-grid {
  display: grid;
  gap: 1rem;
  grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
}

.latest-card {
  background-color: var(--color-surface);
  border-radius: 1.25rem;
  box-shadow: var(--shadow-sm);
  overflow: hidden;
  transition: transform 0.2s ease, box-shadow 0.2s ease;
}

.latest-card:hover {
  transform: translateY(-2px);
  box-shadow: var(--shadow-md);
}

.latest-card__link {
  display: grid;
  gap: 0.75rem;
  padding: 1.5rem;
  color: inherit;
  text-decoration: none;
}

.latest-card__link h3 {
  margin: 0;
  font-size: 1.2rem;
}

.latest-card__meta {
  margin: 0;
  color: var(--color-text-muted);
  font-size: 0.9rem;
  display: flex;
  gap: 0.5rem;
  flex-wrap: wrap;
}

.latest-card__excerpt {
  margin: 0;
  color: var(--color-text-muted);
  line-height: 1.6;
}

@media (max-width: 640px) {
  .feature {
    grid-template-columns: minmax(0, 1fr);
    justify-items: center;
    text-align: center;
  }

  .feature__meta {
    justify-content: center;
  }
}
</style>
