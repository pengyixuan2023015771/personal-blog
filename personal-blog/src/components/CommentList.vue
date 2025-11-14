<template>
  <div class="comment-list">
    <article v-for="comment in topLevelComments" :key="comment.id" class="comment">
      <header class="comment__header">
        <div class="comment__author-info">
          <h3 class="comment__author">{{ comment.author_name }}</h3>
          <span class="comment__date">{{ formatDate(comment.created_at) }}</span>
        </div>
        <div class="comment__actions">
          <button
            v-if="isAuthenticated"
            class="comment__reply"
            type="button"
            @click="handleReplyClick(comment)"
          >
            回复
          </button>
          <button
            v-if="canDelete(comment)"
            class="comment__delete"
            type="button"
            :disabled="deletingIds.has(comment.id)"
            :title="isPostAuthor ? '删除评论（文章作者）' : '删除我的评论'"
            @click="handleDelete(comment)"
          >
            {{ deletingIds.has(comment.id) ? '删除中...' : '删除' }}
          </button>
        </div>
      </header>
      <p class="comment__content">{{ comment.content }}</p>

      <!-- 回复表单 -->
      <div v-if="replyingTo === comment.id" class="comment__reply-form">
        <CommentForm
          :loading="submitting"
          :parent-id="comment.id"
          @submit="handleReplySubmit"
          @cancel="replyingTo = null"
        />
      </div>

      <!-- 回复列表 -->
      <div v-if="comment.replies && comment.replies.length" class="comment__replies">
        <article
          v-for="reply in comment.replies"
          :key="reply.id"
          class="comment comment--reply"
        >
          <header class="comment__header">
            <div class="comment__author-info">
              <h4 class="comment__author">
                {{ reply.author_name }}
                <span class="comment__reply-to">回复 @{{ comment.author_name }}</span>
              </h4>
              <span class="comment__date">{{ formatDate(reply.created_at) }}</span>
            </div>
            <button
              v-if="canDelete(reply)"
              class="comment__delete"
              type="button"
              :disabled="deletingIds.has(reply.id)"
              @click="handleDelete(reply)"
            >
              {{ deletingIds.has(reply.id) ? '删除中...' : '删除' }}
            </button>
          </header>
          <p class="comment__content">{{ reply.content }}</p>
        </article>
      </div>
    </article>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { supabase } from '@/lib/supabaseClient'
import { useAuthStore } from '@/stores/auth'
import CommentForm from './CommentForm.vue'
import type { Comment } from '@/types'

const props = defineProps<{
  comments: Comment[]
  postAuthorId?: string | null
}>()

const emit = defineEmits<{
  deleted: [commentId: number]
  reply: [comment: { content: string; parentId?: number }]
  refresh: []
}>()

const { currentUser, isAuthenticated } = useAuthStore()

const replyingTo = ref<number | null>(null)
const submitting = ref(false)

// 将评论组织成树形结构
const topLevelComments = computed(() => {
  const commentsMap = new Map<number, Comment>()
  const topLevel: Comment[] = []

  // 先创建所有评论的映射
  props.comments.forEach((comment) => {
    commentsMap.set(comment.id, { ...comment, replies: [] })
  })

  // 组织成树形结构
  props.comments.forEach((comment) => {
    const commentWithReplies = commentsMap.get(comment.id)!
    if (comment.parent_id === null) {
      topLevel.push(commentWithReplies)
    } else {
      const parent = commentsMap.get(comment.parent_id)
      if (parent) {
        if (!parent.replies) parent.replies = []
        parent.replies.push(commentWithReplies)
      }
    }
  })

  return topLevel
})

const deletingIds = ref<Set<number>>(new Set())

const isPostAuthor = computed(() => {
  if (!props.postAuthorId || !currentUser.value) return false
  return props.postAuthorId === currentUser.value.id
})

const canDelete = (comment: Comment) => {
  if (!currentUser.value) return false
  // 文章作者可以删除所有评论
  if (isPostAuthor.value) return true
  // 评论作者可以删除自己的评论
  return comment.user_id === currentUser.value.id
}

const handleDelete = async (comment: Comment) => {
  if (!canDelete(comment)) {
    return
  }

  const confirmMessage = isPostAuthor.value
    ? `确定要删除这条评论吗？\n\n评论作者：${comment.author_name}\n评论内容：${comment.content.slice(0, 50)}${comment.content.length > 50 ? '...' : ''}`
    : `确定要删除你的这条评论吗？\n\n此操作不可恢复。`

  if (!confirm(confirmMessage)) {
    return
  }

  if (!currentUser.value) {
    alert('请先登录')
    return
  }

  deletingIds.value.add(comment.id)

  try {
    const { error } = await supabase.from('comments').delete().eq('id', comment.id)

    if (error) {
      console.error('Delete comment error:', error)
      alert(`删除失败：${error.message}\n\n请检查是否有权限删除此评论。`)
    } else {
      emit('deleted', comment.id)
    }
  } catch (err: any) {
    console.error('Unexpected delete error:', err)
    alert(`删除失败：${err?.message || '未知错误'}`)
  } finally {
    deletingIds.value.delete(comment.id)
  }
}

const handleReplyClick = (comment: Comment) => {
  replyingTo.value = comment.id
}

const handleReplySubmit = async (payload: { content: string; parentId?: number }) => {
  submitting.value = true
  try {
    emit('reply', { content: payload.content, parentId: payload.parentId } as any)
    replyingTo.value = null
    // 重新加载评论列表
    emit('refresh')
  } finally {
    submitting.value = false
  }
}

const formatDate = (value: string) =>
  new Intl.DateTimeFormat('zh-CN', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(value))
</script>

<style scoped>
.comment-list {
  display: grid;
  gap: 1.25rem;
}

.comment {
  padding: 1rem 1.25rem;
  border-radius: 0.75rem;
  background-color: var(--color-surface);
  box-shadow: var(--shadow-xs);
}

.comment__header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 1rem;
  margin-bottom: 0.5rem;
}

.comment__author-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}

.comment__delete {
  padding: 0.4rem 0.8rem;
  border-radius: 0.5rem;
  border: 1px solid var(--color-border);
  background-color: var(--color-background);
  color: var(--color-error);
  font-size: 0.875rem;
  font-weight: 500;
  cursor: pointer;
  transition: background-color 0.2s ease, transform 0.2s ease;
  flex-shrink: 0;
}

.comment__delete:hover:not(:disabled) {
  background-color: rgba(239, 68, 68, 0.1);
  transform: translateY(-1px);
}

.comment__delete:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.comment__author {
  margin: 0;
  font-size: 1rem;
  font-weight: 600;
}

.comment__date {
  font-size: 0.75rem;
  color: var(--color-text-muted);
}

.comment__content {
  margin: 0;
  line-height: 1.5;
  white-space: pre-wrap;
}

.comment__actions {
  display: flex;
  gap: 0.5rem;
  flex-shrink: 0;
}

.comment__reply {
  padding: 0.4rem 0.8rem;
  border-radius: 0.5rem;
  border: 1px solid var(--color-border);
  background-color: var(--color-background);
  color: var(--color-primary);
  font-size: 0.875rem;
  font-weight: 500;
  cursor: pointer;
  transition: background-color 0.2s ease, transform 0.2s ease;
}

.comment__reply:hover {
  background-color: var(--color-primary-soft);
  transform: translateY(-1px);
}

.comment__reply-form {
  margin-top: 1rem;
  padding-top: 1rem;
  border-top: 1px solid var(--color-border);
}

.comment__replies {
  margin-top: 1rem;
  padding-left: 2rem;
  border-left: 2px solid var(--color-border);
  display: grid;
  gap: 1rem;
}

.comment--reply {
  background-color: var(--color-background);
}

.comment__reply-to {
  color: var(--color-text-muted);
  font-weight: 400;
  font-size: 0.9em;
}
</style>
