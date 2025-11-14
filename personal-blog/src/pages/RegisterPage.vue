<template>
  <section class="auth">
    <header class="auth__header">
      <h1>注册账号</h1>
      <p>注册后即可登录后台，管理文章与评论。</p>
    </header>

    <form class="auth__form" @submit.prevent="handleSubmit">
      <label class="field">
        <span>邮箱</span>
        <input v-model="form.email" type="email" placeholder="you@example.com" required />
      </label>

      <label class="field">
        <span>密码</span>
        <input v-model="form.password" type="password" placeholder="至少 6 位" minlength="6" required />
      </label>

      <label class="field">
        <span>昵称/用户名（选填）</span>
        <input v-model="form.username" type="text" placeholder="登录后展示的名称" />
      </label>

      <p v-if="infoMessage" class="auth__info">{{ infoMessage }}</p>
      <p v-if="errorMessage" class="auth__error">{{ errorMessage }}</p>

      <button type="submit" class="auth__submit" :disabled="submitting">
        {{ submitting ? '注册中...' : '注册' }}
      </button>
    </form>

    <p class="auth__footer">
      已有账号？
      <RouterLink :to="{ name: 'login' }">直接登录</RouterLink>
    </p>
  </section>
</template>

<script setup lang="ts">
import { reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const router = useRouter()
const { signUp } = useAuthStore()

const form = reactive({
  email: '',
  password: '',
  username: '',
})

const submitting = ref(false)
const errorMessage = ref<string | null>(null)
const infoMessage = ref<string | null>(null)

const handleSubmit = async () => {
  submitting.value = true
  errorMessage.value = null
  infoMessage.value = null

  try {
    await signUp(form.email.trim(), form.password, form.username.trim() || undefined)
    infoMessage.value = '注册成功！如果开启了邮箱验证，请前往邮箱完成验证。'
    setTimeout(() => {
      router.push({ name: 'login', query: { email: form.email } })
    }, 1500)
  } catch (error: any) {
    errorMessage.value = error.message ?? '注册失败，请稍后重试。'
  } finally {
    submitting.value = false
  }
}
</script>

<style scoped>
.auth {
  max-width: 460px;
  margin: 4rem auto;
  padding: 2.75rem;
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

.auth__info {
  margin: 0;
  padding: 0.75rem 1rem;
  border-radius: 0.9rem;
  background-color: rgba(99, 102, 241, 0.08);
  color: var(--color-primary);
  font-size: 0.9rem;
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
