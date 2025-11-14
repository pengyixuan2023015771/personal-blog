<template>
  <section class="auth">
    <header class="auth__header">
      <h1>登录</h1>
      <p>使用邮箱和密码登录后台，管理博客内容。</p>
    </header>

    <form class="auth__form" @submit.prevent="handleSubmit">
      <label class="field">
        <span>邮箱</span>
        <input v-model="form.email" type="email" placeholder="you@example.com" required />
      </label>

      <label class="field">
        <span>密码</span>
        <input v-model="form.password" type="password" placeholder="请输入密码" minlength="6" required />
      </label>

      <p v-if="errorMessage" class="auth__error">{{ errorMessage }}</p>

      <button type="submit" class="auth__submit" :disabled="submitting">
        {{ submitting ? '登录中...' : '登录' }}
      </button>
    </form>

    <p class="auth__footer">
      还没有账号？
      <RouterLink :to="{ name: 'register' }">注册一个新账号</RouterLink>
    </p>
  </section>
</template>

<script setup lang="ts">
import { reactive, ref } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const router = useRouter()
const route = useRoute()
const { signIn } = useAuthStore()

const form = reactive({
  email: '',
  password: '',
})

const submitting = ref(false)
const errorMessage = ref<string | null>(null)

const handleSubmit = async () => {
  submitting.value = true
  errorMessage.value = null
  try {
    await signIn(form.email.trim(), form.password)
    const redirect = (route.query.redirect as string | undefined) ?? '/dashboard'
    await router.push(redirect)
  } catch (error: any) {
    errorMessage.value = error.message ?? '登录失败，请稍后重试。'
  } finally {
    submitting.value = false
  }
}
</script>

<style scoped>
.auth {
  max-width: 420px;
  margin: 4rem auto;
  padding: 2.5rem;
  border-radius: 1.5rem;
  background-color: var(--color-surface);
  box-shadow: var(--shadow-sm);
}

.auth__header {
  text-align: center;
  margin-bottom: 2rem;
}

.auth__header h1 {
  margin-bottom: 0.5rem;
}

.auth__form {
  display: grid;
  gap: 1.25rem;
}

.field {
  display: grid;
  gap: 0.5rem;
}

input {
  width: 100%;
  padding: 0.75rem 1rem;
  border-radius: 0.8rem;
  border: 1px solid var(--color-border);
  font: inherit;
}

input:focus {
  outline: 2px solid var(--color-primary-soft);
  outline-offset: 2px;
}

.auth__error {
  margin: 0;
  color: var(--color-error);
  font-size: 0.9rem;
}

.auth__submit {
  padding: 0.85rem;
  border-radius: 0.9rem;
  border: none;
  background-color: var(--color-primary);
  color: #fff;
  font-weight: 600;
  cursor: pointer;
  transition: transform 0.2s ease;
}

.auth__submit:disabled {
  opacity: 0.7;
  cursor: not-allowed;
}

.auth__submit:not(:disabled):hover {
  transform: translateY(-1px);
}

.auth__footer {
  margin-top: 1.5rem;
  text-align: center;
  color: var(--color-text-muted);
}

.auth__footer a {
  color: var(--color-primary);
  font-weight: 600;
}
</style>
