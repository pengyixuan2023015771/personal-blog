<template>
  <div v-if="!isAuthenticated" class="comment-form__login-prompt">
    <p>请先登录后才能发表评论</p>
    <RouterLink class="btn-login" :to="{ name: 'login', query: { redirect: $route.fullPath } }">
      前往登录
    </RouterLink>
  </div>
  <form v-else class="comment-form" @submit.prevent="handleSubmit">
    <label class="field">
      <span>评论内容 *</span>
      <textarea
        v-model="form.content"
        rows="4"
        :placeholder="parentId ? '写下你的回复...' : '分享你的想法...'"
        required
      ></textarea>
    </label>

    <p v-if="localError" class="error">{{ localError }}</p>

    <div class="form-actions">
      <button v-if="parentId" class="btn-cancel" type="button" @click="handleCancel">
        取消
      </button>
      <button class="submit" type="submit" :disabled="loading">
        {{ loading ? '提交中...' : parentId ? '回复' : '发布评论' }}
      </button>
    </div>
  </form>
</template>

<script setup lang="ts">
import { reactive, ref } from 'vue'
import { RouterLink } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

interface CommentPayload {
  content: string
  parentId?: number
}

const props = defineProps<{
  loading: boolean
  parentId?: number
}>()

const emit = defineEmits<{
  submit: [payload: CommentPayload]
  cancel: []
}>()

const { isAuthenticated } = useAuthStore()

const form = reactive<CommentPayload>({
  content: '',
})

const localError = ref<string | null>(null)

const handleSubmit = () => {
  if (!isAuthenticated) {
    localError.value = '请先登录'
    return
  }

  if (!form.content.trim()) {
    localError.value = '请填写评论内容。'
    return
  }

  localError.value = null
  emit('submit', {
    content: form.content.trim(),
    parentId: props.parentId,
  })

  form.content = ''
}

const handleCancel = () => {
  form.content = ''
  localError.value = null
  emit('cancel')
}
</script>

<style scoped>
.comment-form {
  display: grid;
  gap: 1rem;
  margin-bottom: 2rem;
}

.comment-form__login-prompt {
  padding: 2rem;
  text-align: center;
  background-color: var(--color-surface);
  border-radius: 1rem;
  box-shadow: var(--shadow-sm);
}

.comment-form__login-prompt p {
  margin: 0 0 1rem;
  color: var(--color-text-muted);
}

.btn-login {
  display: inline-block;
  padding: 0.6rem 1.4rem;
  border-radius: 999px;
  background-color: var(--color-primary);
  color: #fff;
  text-decoration: none;
  font-weight: 600;
  transition: transform 0.2s ease;
}

.btn-login:hover {
  transform: translateY(-1px);
  background-color: rgba(99, 102, 241, 0.9);
}

.field {
  display: grid;
  gap: 0.4rem;
  font-size: 0.9rem;
}

input,
textarea {
  width: 100%;
  border-radius: 0.6rem;
  border: 1px solid var(--color-border);
  padding: 0.75rem 1rem;
  font: inherit;
  resize: vertical;
  background-color: var(--color-surface);
}

input:focus,
textarea:focus {
  outline: 2px solid var(--color-primary-soft);
  outline-offset: 1px;
}

.error {
  margin: 0;
  color: var(--color-error);
  font-size: 0.875rem;
}

.form-actions {
  display: flex;
  gap: 0.75rem;
  justify-content: flex-end;
}

.submit {
  padding: 0.6rem 1.4rem;
  border-radius: 999px;
  border: none;
  background-color: var(--color-primary);
  color: #fff;
  font-weight: 600;
  cursor: pointer;
  transition: transform 0.2s ease;
}

.submit:disabled {
  cursor: not-allowed;
  opacity: 0.6;
}

.submit:not(:disabled):hover {
  transform: translateY(-1px);
}

.btn-cancel {
  padding: 0.6rem 1.4rem;
  border-radius: 999px;
  border: 1px solid var(--color-border);
  background-color: var(--color-surface);
  color: var(--color-text);
  font-weight: 600;
  cursor: pointer;
  transition: background-color 0.2s ease;
}

.btn-cancel:hover {
  background-color: var(--color-border);
}
</style>
