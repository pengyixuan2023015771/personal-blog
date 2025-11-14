<template>
  <section class="author-page">
    <div v-if="loading" class="state">正在加载作者信息...</div>
    <div v-else-if="errorMessage" class="state state--error">
      {{ errorMessage }}
      <button class="retry" type="button" @click="loadAuthorData">重试</button>
    </div>
    <div v-else-if="profile" class="author-content">
      <header class="author-header">
        <div class="author-avatar" :style="avatarStyle">
          <span v-if="!profile.avatar_url">{{ initials }}</span>
          <img v-else :src="profile.avatar_url" :alt="displayName" />
        </div>
        <div class="author-meta">
          <h1>{{ displayName }}</h1>
          <p class="author-username">@{{ profile.username }}</p>
          <p v-if="profile.bio" class="author-bio">{{ profile.bio }}</p>
          <div class="author-stats">
            <span>公开文章：{{ stats.published }}</span>
            <span v-if="isSelf">草稿：{{ stats.drafts }}</span>
          </div>
          <RouterLink v-if="isSelf" class="btn-manage" to="/my-posts">
            管理我的文章
          </RouterLink>
        </div>
      </header>

      <section class="author-posts">
        <h2>文章列表</h2>
        <PostList
          v-if="posts.length"
          :posts="posts"
          :manage="isSelf"
          @deleted="handlePostDeleted"
        />
        <p v-else class="state">暂时还没有文章。</p>
      </section>
    </div>
    <div v-else class="state">未找到该作者。</div>
  </section>
</template>

<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import { RouterLink } from 'vue-router'
import { supabase } from '@/lib/supabaseClient'
import { useAuthStore } from '@/stores/auth'
import PostList from '@/components/PostList.vue'
import type { Post, Profile } from '@/types'

const props = defineProps<{ id: string }>()

const { currentUser } = useAuthStore()

const profile = ref<Profile | null>(null)
const posts = ref<Post[]>([])
const loading = ref(true)
const errorMessage = ref<string | null>(null)
const stats = ref({ published: 0, drafts: 0 })

const isSelf = computed(() => currentUser.value?.id === props.id)

const displayName = computed(() => profile.value?.full_name?.trim() || profile.value?.username || '作者')

const initials = computed(() => displayName.value.slice(0, 2).toUpperCase())

const avatarStyle = computed(() => {
  if (profile.value?.avatar_url) return {}
  return {
    background: 'linear-gradient(135deg, rgba(99,102,241,0.12), rgba(236,72,153,0.12))',
    color: 'var(--color-primary)',
  }
})

const loadAuthorData = async () => {
  loading.value = true
  errorMessage.value = null

  try {
    const profilePromise = supabase.from('profiles').select('*').eq('id', props.id).maybeSingle()

    let postsQuery = supabase
      .from('posts')
      .select(
        `*,
        profiles ( id, username, full_name, avatar_url ),
        categories ( id, name )`,
        { count: 'exact' }
      )
      .eq('author_id', props.id)
      .order('published_at', { ascending: false, nullsFirst: false })
      .order('created_at', { ascending: false })

    if (!isSelf.value) {
      postsQuery = postsQuery.eq('status', 'published')
    } else {
      // 自己可以看到所有状态的文章，但排除私密文章（除非是自己的）
      // 这里不需要额外过滤，因为已经通过 author_id 过滤了
    }

    const [{ data: profileData, error: profileError }, { data: postsData, error: postsError, count }] =
      await Promise.all([profilePromise, postsQuery])

    if (profileError) {
      throw profileError
    }

    profile.value = profileData

    if (!profile.value) {
      posts.value = []
      stats.value = { published: 0, drafts: 0 }
      return
    }

    if (postsError) {
      throw postsError
    }

    posts.value = postsData ?? []

    const published = posts.value.filter((post) => post.published_at !== null).length
    const drafts = posts.value.filter((post) => post.published_at === null).length

    stats.value = {
      published: isSelf.value ? published : (count ?? published),
      drafts: isSelf.value ? drafts : 0,
    }
  } catch (err: any) {
    console.error('Failed to load author page:', err)
    errorMessage.value = err?.message || '加载作者信息时发生错误，请稍后重试'
    profile.value = null
    posts.value = []
    stats.value = { published: 0, drafts: 0 }
  } finally {
    loading.value = false
  }
}

const handlePostDeleted = () => {
  loadAuthorData()
}

watch(
  () => props.id,
  (newId, oldId) => {
    if (newId && newId !== oldId) {
      loadAuthorData()
    }
  }
)

onMounted(loadAuthorData)
</script>

<style scoped>
.author-page {
  display: grid;
  gap: 2.5rem;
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

.author-content {
  display: grid;
  gap: 2rem;
}

.author-header {
  display: flex;
  flex-wrap: wrap;
  gap: 1.5rem;
  align-items: center;
}

.author-avatar {
  width: 96px;
  height: 96px;
  border-radius: 50%;
  display: grid;
  place-items: center;
  font-size: 2rem;
  font-weight: 700;
  overflow: hidden;
}

.author-avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.author-meta {
  flex: 1;
  min-width: 220px;
  display: grid;
  gap: 0.75rem;
}

.author-meta h1 {
  margin: 0;
  font-size: 2rem;
}

.author-username {
  margin: 0;
  color: var(--color-text-muted);
}

.author-bio {
  margin: 0;
  line-height: 1.6;
  color: var(--color-text-muted);
}

.author-stats {
  display: flex;
  gap: 1.25rem;
  font-weight: 600;
  color: var(--color-primary);
}

.btn-manage {
  align-self: flex-start;
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.6rem 1.2rem;
  border-radius: 0.75rem;
  background-color: var(--color-primary);
  color: #fff;
  text-decoration: none;
  font-weight: 600;
  transition: transform 0.2s ease, background-color 0.2s ease;
}

.btn-manage:hover {
  transform: translateY(-1px);
  background-color: rgba(99, 102, 241, 0.9);
}

.author-posts {
  display: grid;
  gap: 1.5rem;
}

.author-posts h2 {
  margin: 0;
}

@media (max-width: 640px) {
  .author-header {
    flex-direction: column;
    align-items: flex-start;
  }

  .author-stats {
    flex-direction: column;
    gap: 0.5rem;
  }
}
</style>
