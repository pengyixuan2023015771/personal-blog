<template>
  <div class="post-list">
    <article v-for="post in posts" :key="post.id" class="post-card">
      <div class="post-card__header">
        <RouterLink class="post-card__title" :to="{ name: 'post', params: { slug: post.slug } }">
          <HighlightText v-if="searchKeyword" :text="post.title" :keyword="searchKeyword" />
          <span v-else>{{ post.title }}</span>
        </RouterLink>
        <div v-if="canManage(post)" class="post-card__actions">
          <RouterLink
            class="post-card__action"
            :to="{ name: 'edit-post', params: { id: post.id } }"
            title="编辑"
          >
            编辑
          </RouterLink>
          <button
            class="post-card__action post-card__action--danger"
            type="button"
            title="删除"
            :disabled="deletingIds.has(post.id)"
            @click="handleDelete(post)"
          >
            {{ deletingIds.has(post.id) ? '删除中...' : '删除' }}
          </button>
        </div>
      </div>
      <p class="post-card__meta">
        <span v-if="post.status === 'published' && post.published_at">
          {{ formatDate(post.published_at) }}
        </span>
        <span v-else-if="post.status === 'draft'" class="post-card__badge">草稿</span>
        <span v-else-if="post.status === 'private'" class="post-card__badge post-card__badge--private">
          私密
        </span>
        <span v-if="post.profiles">• {{ getAuthorName(post) }}</span>
        <span v-if="post.categories?.name">• {{ post.categories.name }}</span>
        <span v-if="post.view_count !== undefined">• 👁️ {{ post.view_count }}</span>
      </p>
              <p v-if="post.excerpt" class="post-card__excerpt">
                <HighlightText v-if="searchKeyword" :text="post.excerpt" :keyword="searchKeyword" />
                <span v-else>{{ post.excerpt }}</span>
              </p>
    </article>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { RouterLink } from 'vue-router'
import { supabase } from '@/lib/supabaseClient'
import { useAuthStore } from '@/stores/auth'
import HighlightText from './HighlightText.vue'
import type { Post } from '@/types'

const props = defineProps<{
  posts: Post[]
  manage?: boolean
  searchKeyword?: string
}>()

const { currentUser } = useAuthStore()

const emit = defineEmits<{
  deleted: [postId: string]
}>()

const deletingIds = ref<Set<string>>(new Set())

const showActions = computed(() => props.manage ?? false)
const posts = computed(() => props.posts)

const formatDate = (value: string | null) => {
  if (!value) return '未发布'
  return new Intl.DateTimeFormat('zh-CN', {
    dateStyle: 'medium',
  }).format(new Date(value))
}

const getAuthorName = (post: Post) =>
  post.profiles?.full_name?.trim() || post.profiles?.username || '未命名作者'

const canManage = (post: Post) =>
  showActions.value && currentUser.value?.id === post.author_id

const handleDelete = async (post: Post) => {
  if (!canManage(post)) {
    return
  }

  if (!confirm(`确定要删除文章《${post.title}》吗？\n\n此操作将同时删除文章的所有评论，且不可恢复。`)) {
    return
  }

  if (!currentUser.value) {
    alert('请先登录')
    return
  }

  deletingIds.value.add(post.id)

  try {
    // 先删除该文章的所有评论
    const { error: commentsError } = await supabase
      .from('comments')
      .delete()
      .eq('post_id', post.id)

    if (commentsError) {
      console.error('Failed to delete comments:', commentsError)
      // 继续删除文章，即使评论删除失败
    }

    // 删除文章
    const { error } = await supabase
      .from('posts')
      .delete()
      .eq('id', post.id)
      .eq('author_id', currentUser.value.id) // 确保只能删除自己的文章

    if (error) {
      console.error('Delete error:', error)
      alert(`删除失败：${error.message}\n\n请检查：1) 是否有权限删除 2) 文章是否存在`)
    } else {
      emit('deleted', post.id)
    }
  } catch (err: any) {
    console.error('Unexpected delete error:', err)
    alert(`删除失败：${err?.message || '未知错误'}`)
  } finally {
    deletingIds.value.delete(post.id)
  }
}
</script>

<style scoped>
.post-list {
  display: grid;
  gap: 1.5rem;
}

.post-card {
  padding: 1.5rem;
  border-radius: 1rem;
  background-color: var(--color-surface);
  box-shadow: var(--shadow-sm);
  transition: transform 0.2s ease, box-shadow 0.2s ease;
}

.post-card:hover {
  transform: translateY(-2px);
  box-shadow: var(--shadow-md);
}

.post-card__header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 1rem;
}

.post-card__title {
  flex: 1;
  color: inherit;
  text-decoration: none;
  font-size: 1.5rem;
  font-weight: 700;
}

.post-card__actions {
  display: flex;
  gap: 0.5rem;
  flex-shrink: 0;
}

.post-card__action {
  padding: 0.3rem 0.8rem;
  border-radius: 0.5rem;
  border: 1px solid var(--color-border);
  background-color: var(--color-surface);
  color: var(--color-text);
  font-size: 0.85rem;
  font-weight: 500;
  cursor: pointer;
  text-decoration: none;
  transition: background-color 0.2s ease;
}

.post-card__action:hover {
  background-color: var(--color-primary-soft);
  color: var(--color-primary);
}

.post-card__action--danger:hover:not(:disabled) {
  background-color: rgba(239, 68, 68, 0.1);
  color: var(--color-error);
  border-color: var(--color-error);
}

.post-card__action:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.post-card__meta {
  margin: 0.75rem 0;
  font-size: 0.875rem;
  color: var(--color-text-muted);
  display: flex;
  gap: 0.5rem;
  flex-wrap: wrap;
}

.post-card__badge {
  padding: 0.1rem 0.4rem;
  border-radius: 0.4rem;
  background-color: var(--color-primary-soft);
  color: var(--color-primary);
  font-weight: 600;
}

.post-card__badge--private {
  background-color: rgba(239, 68, 68, 0.1);
  color: var(--color-error);
}

.post-card__excerpt {
  margin: 0;
  line-height: 1.6;
}
</style>
