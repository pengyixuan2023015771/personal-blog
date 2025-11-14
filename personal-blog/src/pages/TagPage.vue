<template>
  <section class="tag-page">
    <div v-if="loading" class="state">正在加载标签文章...</div>
    <div v-else-if="errorMessage" class="state state--error">
      {{ errorMessage }}
      <button class="retry" type="button" @click="loadTagData">重试</button>
    </div>
    <template v-else-if="tag">
      <header class="page-header">
        <RouterLink class="back-link" to="/">← 返回首页</RouterLink>
        <h1># {{ tag.name }}</h1>
        <p v-if="tag.description" class="page-subtitle">{{ tag.description }}</p>
        <div class="tag-stats">
          <span>{{ posts.length }} 篇文章</span>
        </div>
      </header>

      <div v-if="posts.length" class="posts-section">
        <PostList :posts="posts" />
      </div>
      <div v-else class="state">该标签下还没有文章。</div>
    </template>
    <div v-else class="state">未找到该标签。</div>
  </section>
</template>

<script setup lang="ts">
import { onMounted, ref, watch } from 'vue'
import { RouterLink } from 'vue-router'
import { supabase } from '@/lib/supabaseClient'
import PostList from '@/components/PostList.vue'
import type { Post, Tag } from '@/types'

const props = defineProps<{ slug: string }>()

const tag = ref<Tag | null>(null)
const posts = ref<Post[]>([])
const loading = ref(true)
const errorMessage = ref<string | null>(null)

const loadTagData = async () => {
  loading.value = true
  errorMessage.value = null

  try {
    // 先获取标签
    const { data: tagData, error: tagError } = await supabase
      .from('tags')
      .select('*')
      .eq('slug', props.slug)
      .maybeSingle()

    if (tagError) throw tagError

    if (!tagData) {
      errorMessage.value = '未找到该标签'
      loading.value = false
      return
    }

    tag.value = tagData

    // 获取该标签下的所有文章
    const { data: postTagsData, error: postTagsError } = await supabase
      .from('post_tags')
      .select('post_id')
      .eq('tag_id', tagData.id)

    if (postTagsError) throw postTagsError

    const postIds = (postTagsData ?? []).map((pt) => pt.post_id)

    if (postIds.length === 0) {
      posts.value = []
      loading.value = false
      return
    }

    // 获取文章详情
    const { data: postsData, error: postsError } = await supabase
      .from('posts')
      .select(
        `*,
        profiles ( id, username, full_name, avatar_url ),
        categories ( id, name ),
        tags:post_tags ( tags ( id, name, slug ) )`
      )
      .in('id', postIds)
      .eq('status', 'published')
      .order('published_at', { ascending: false, nullsFirst: false })
      .order('created_at', { ascending: false })

    if (postsError) throw postsError

    // 处理标签数据
    posts.value = (postsData ?? []).map((post: any) => ({
      ...post,
      tags: post.tags?.map((pt: any) => pt.tags).filter(Boolean) ?? [],
    }))
  } catch (err: any) {
    console.error('Failed to load tag:', err)
    errorMessage.value = err?.message || '加载标签文章失败，请稍后重试'
    tag.value = null
    posts.value = []
  } finally {
    loading.value = false
  }
}

watch(
  () => props.slug,
  (newSlug) => {
    if (newSlug) {
      loadTagData()
    }
  }
)

onMounted(loadTagData)
</script>

<style scoped>
.tag-page {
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

.tag-stats {
  margin-top: 1rem;
  font-weight: 600;
  color: var(--color-primary);
}

.posts-section {
  margin-top: 1rem;
}
</style>

