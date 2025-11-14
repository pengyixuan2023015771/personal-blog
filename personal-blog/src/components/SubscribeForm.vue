<template>
  <div class="subscribe-form">
    <h3 class="subscribe-form__title">订阅更新</h3>
    <p class="subscribe-form__description">订阅后，新文章发布时会收到邮件通知。</p>
    <form @submit.prevent="handleSubmit">
      <div class="subscribe-form__input-group">
        <input
          v-model="email"
          type="email"
          placeholder="输入你的邮箱地址"
          required
          class="subscribe-form__input"
        />
        <button type="submit" class="subscribe-form__button" :disabled="loading">
          {{ loading ? '订阅中...' : '订阅' }}
        </button>
      </div>
      <p v-if="message" :class="['subscribe-form__message', messageType]">
        {{ message }}
      </p>
    </form>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { subscribeToUpdates } from '@/composables/useEmailNotification'
import { useAuthStore } from '@/stores/auth'

const { currentUser } = useAuthStore()

const email = ref('')
const loading = ref(false)
const message = ref('')
const messageType = ref<'success' | 'error'>('success')

const handleSubmit = async () => {
  if (!email.value.trim()) return

  loading.value = true
  message.value = ''

  try {
    const success = await subscribeToUpdates(email.value.trim(), currentUser.value?.id)
    if (success) {
      message.value = '订阅成功！'
      messageType.value = 'success'
      email.value = ''
    } else {
      message.value = '订阅失败，请稍后重试。'
      messageType.value = 'error'
    }
  } catch (err) {
    message.value = '订阅失败，请稍后重试。'
    messageType.value = 'error'
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.subscribe-form {
  padding: 1.5rem;
  background-color: var(--color-surface);
  border-radius: 0.75rem;
  box-shadow: var(--shadow-sm);
}

.subscribe-form__title {
  margin: 0 0 0.5rem;
  font-size: 1.2rem;
  font-weight: 600;
}

.subscribe-form__description {
  margin: 0 0 1rem;
  font-size: 0.9rem;
  color: var(--color-text-muted);
}

.subscribe-form__input-group {
  display: flex;
  gap: 0.75rem;
}

.subscribe-form__input {
  flex: 1;
  padding: 0.75rem;
  border: 1px solid var(--color-border);
  border-radius: 0.5rem;
  background-color: var(--color-background);
  color: var(--color-text);
}

.subscribe-form__button {
  padding: 0.75rem 1.5rem;
  border: none;
  border-radius: 0.5rem;
  background-color: var(--color-primary);
  color: #fff;
  font-weight: 600;
  cursor: pointer;
  transition: background-color 0.2s ease;
}

.subscribe-form__button:hover:not(:disabled) {
  background-color: rgba(99, 102, 241, 0.9);
}

.subscribe-form__button:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.subscribe-form__message {
  margin: 0.75rem 0 0;
  font-size: 0.875rem;
}

.subscribe-form__message.success {
  color: var(--color-primary);
}

.subscribe-form__message.error {
  color: var(--color-error);
}

@media (max-width: 640px) {
  .subscribe-form__input-group {
    flex-direction: column;
  }
}
</style>

