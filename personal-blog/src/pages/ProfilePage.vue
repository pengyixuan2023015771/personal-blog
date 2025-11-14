<template>
  <section class="profile-page">
    <div v-if="loading" class="state">正在加载个人资料...</div>
    <div v-else-if="errorMessage" class="state state--error">
      {{ errorMessage }}
      <button class="retry" type="button" @click="loadProfile">重试</button>
    </div>
    <div v-else-if="profile" class="profile-content">
      <header class="profile-header">
        <div class="profile-avatar" :style="avatarStyle">
          <span v-if="!profile.avatar_url">{{ initials }}</span>
          <img v-else :src="profile.avatar_url" :alt="displayName" />
        </div>
        <div class="profile-meta">
          <h1>{{ displayName }}</h1>
          <p class="profile-username">@{{ profile.username }}</p>
          <p v-if="profile.bio" class="profile-bio">{{ profile.bio }}</p>
          <div class="profile-stats">
            <RouterLink class="stat-item" :to="{ name: 'my-posts' }">
              <span class="stat-value">{{ stats.posts }}</span>
              <span class="stat-label">文章</span>
            </RouterLink>
            <div class="stat-item">
              <span class="stat-value">{{ stats.comments }}</span>
              <span class="stat-label">评论</span>
            </div>
            <div class="stat-item">
              <span class="stat-value">{{ stats.published }}</span>
              <span class="stat-label">已发布</span>
            </div>
          </div>
        </div>
      </header>

      <section class="profile-sections">
        <div class="section-card">
          <h2>个人资料</h2>
          <form class="profile-form" @submit.prevent="handleSaveProfile">
            <label class="field">
              <span>昵称</span>
              <input v-model="editForm.full_name" type="text" placeholder="你的昵称" />
            </label>
            <label class="field">
              <span>用户名</span>
              <input v-model="editForm.username" type="text" placeholder="用户名" required />
              <small class="field-hint">用于显示在个人主页 URL 中</small>
            </label>
            <label class="field">
              <span>个人简介</span>
              <textarea
                v-model="editForm.bio"
                rows="4"
                placeholder="介绍一下自己..."
              ></textarea>
            </label>
            <label class="field">
              <span>头像 URL</span>
              <input v-model="editForm.avatar_url" type="url" placeholder="https://example.com/avatar.jpg" />
              <small class="field-hint">输入头像图片的完整 URL 地址</small>
            </label>
            <div class="form-actions">
              <button class="btn-save" type="submit" :disabled="saving">
                {{ saving ? '保存中...' : '保存更改' }}
              </button>
              <button class="btn-cancel" type="button" @click="resetForm" :disabled="saving">
                取消
              </button>
            </div>
            <p v-if="saveError" class="error">{{ saveError }}</p>
            <p v-if="saveSuccess" class="success">{{ saveSuccess }}</p>
          </form>
        </div>

        <div class="section-card">
          <h2>快速操作</h2>
          <div class="quick-actions">
            <RouterLink class="action-link" :to="{ name: 'my-posts' }">
              <span>📝</span>
              <div>
                <strong>我的文章</strong>
                <p>管理你的文章和草稿</p>
              </div>
            </RouterLink>
            <RouterLink class="action-link" :to="{ name: 'new-post' }">
              <span>✍️</span>
              <div>
                <strong>写新文章</strong>
                <p>开始创作新的内容</p>
              </div>
            </RouterLink>
            <RouterLink class="action-link" :to="{ name: 'author', params: { id: profile.id } }">
              <span>👤</span>
              <div>
                <strong>我的主页</strong>
                <p>查看公开的个人主页</p>
              </div>
            </RouterLink>
          </div>
        </div>

        <div class="section-card">
          <h2>账户信息</h2>
          <div class="account-info">
            <div class="info-item">
              <span class="info-label">邮箱</span>
              <span class="info-value">{{ currentUser?.email || '未设置' }}</span>
            </div>
            <div class="info-item">
              <span class="info-label">注册时间</span>
              <span class="info-value">{{ formatDate(profile.created_at) }}</span>
            </div>
            <div class="info-item">
              <span class="info-label">用户 ID</span>
              <span class="info-value info-value--mono">{{ profile.id }}</span>
            </div>
          </div>
        </div>
      </section>
    </div>
  </section>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue'
import { RouterLink } from 'vue-router'
import { supabase } from '@/lib/supabaseClient'
import { useAuthStore, initAuth } from '@/stores/auth'
import type { Profile } from '@/types'

const { currentUser, profile: storeProfile } = useAuthStore()

const profile = ref<Profile | null>(null)
const loading = ref(true)
const saving = ref(false)
const errorMessage = ref<string | null>(null)
const saveError = ref<string | null>(null)
const saveSuccess = ref<string | null>(null)
const stats = ref({ posts: 0, comments: 0, published: 0 })

const editForm = reactive({
  username: '',
  full_name: '',
  bio: '',
  avatar_url: '',
})

const displayName = computed(() => profile.value?.full_name?.trim() || profile.value?.username || '用户')

const initials = computed(() => displayName.value.slice(0, 2).toUpperCase())

const avatarStyle = computed(() => {
  if (profile.value?.avatar_url) return {}
  return {
    background: 'linear-gradient(135deg, rgba(99,102,241,0.12), rgba(236,72,153,0.12))',
    color: 'var(--color-primary)',
  }
})

const loadProfile = async () => {
  if (!currentUser.value) {
    errorMessage.value = '请先登录'
    loading.value = false
    return
  }

  loading.value = true
  errorMessage.value = null

  try {
    // 加载个人资料
    const { data: profileData, error: profileError } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', currentUser.value.id)
      .maybeSingle()

    if (profileError) throw profileError

    if (!profileData) {
      errorMessage.value = '未找到个人资料'
      return
    }

    profile.value = profileData

    // 初始化编辑表单
    editForm.username = profileData.username
    editForm.full_name = profileData.full_name || ''
    editForm.bio = profileData.bio || ''
    editForm.avatar_url = profileData.avatar_url || ''

    // 加载统计数据
    const [postsResult, commentsResult] = await Promise.all([
      supabase
        .from('posts')
        .select('id, published_at', { count: 'exact' })
        .eq('author_id', currentUser.value.id),
      supabase
        .from('comments')
        .select('id', { count: 'exact' })
        .eq('user_id', currentUser.value.id),
    ])

    if (postsResult.error) throw postsResult.error
    if (commentsResult.error) throw commentsResult.error

    const publishedCount = postsResult.data?.filter((p) => p.published_at !== null).length ?? 0

    stats.value = {
      posts: postsResult.count ?? postsResult.data?.length ?? 0,
      comments: commentsResult.count ?? commentsResult.data?.length ?? 0,
      published: publishedCount,
    }
  } catch (err: any) {
    console.error('Failed to load profile:', err)
    errorMessage.value = err?.message || '加载个人资料失败，请稍后重试'
  } finally {
    loading.value = false
  }
}

const resetForm = () => {
  if (!profile.value) return
  editForm.username = profile.value.username
  editForm.full_name = profile.value.full_name || ''
  editForm.bio = profile.value.bio || ''
  editForm.avatar_url = profile.value.avatar_url || ''
  saveError.value = null
  saveSuccess.value = null
}

const handleSaveProfile = async () => {
  if (!currentUser.value || !profile.value) return

  saving.value = true
  saveError.value = null
  saveSuccess.value = null

  try {
    // 验证用户名
    if (!editForm.username.trim()) {
      saveError.value = '用户名不能为空'
      saving.value = false
      return
    }

    // 检查用户名是否已被其他用户使用
    if (editForm.username !== profile.value.username) {
      const { data: existing } = await supabase
        .from('profiles')
        .select('id')
        .eq('username', editForm.username.trim())
        .neq('id', currentUser.value.id)
        .maybeSingle()

      if (existing) {
        saveError.value = '该用户名已被使用，请选择其他用户名'
        saving.value = false
        return
      }
    }

    const { error } = await supabase
      .from('profiles')
      .update({
        username: editForm.username.trim(),
        full_name: editForm.full_name.trim() || null,
        bio: editForm.bio.trim() || null,
        avatar_url: editForm.avatar_url.trim() || null,
      })
      .eq('id', currentUser.value.id)

    if (error) throw error

    // 重新加载资料
    await loadProfile()
    // 更新 store 中的 profile - 通过重新初始化来刷新
    await initAuth()

    saveSuccess.value = '个人资料已更新'
    setTimeout(() => {
      saveSuccess.value = null
    }, 3000)
  } catch (err: any) {
    console.error('Failed to save profile:', err)
    saveError.value = err?.message || '保存失败，请稍后重试'
  } finally {
    saving.value = false
  }
}

const formatDate = (value: string) =>
  new Intl.DateTimeFormat('zh-CN', {
    dateStyle: 'medium',
  }).format(new Date(value))

onMounted(loadProfile)
</script>

<style scoped>
.profile-page {
  display: grid;
  gap: 2rem;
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

.profile-content {
  display: grid;
  gap: 2rem;
}

.profile-header {
  display: flex;
  flex-wrap: wrap;
  gap: 1.5rem;
  align-items: center;
  padding: 2rem;
  background-color: var(--color-surface);
  border-radius: 1rem;
  box-shadow: var(--shadow-sm);
}

.profile-avatar {
  width: 96px;
  height: 96px;
  border-radius: 50%;
  display: grid;
  place-items: center;
  font-size: 2rem;
  font-weight: 700;
  overflow: hidden;
  flex-shrink: 0;
}

.profile-avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.profile-meta {
  flex: 1;
  min-width: 220px;
  display: grid;
  gap: 0.75rem;
}

.profile-meta h1 {
  margin: 0;
  font-size: 2rem;
}

.profile-username {
  margin: 0;
  color: var(--color-text-muted);
}

.profile-bio {
  margin: 0;
  line-height: 1.6;
  color: var(--color-text-muted);
}

.profile-stats {
  display: flex;
  gap: 2rem;
  margin-top: 0.5rem;
}

.stat-item {
  display: grid;
  gap: 0.25rem;
  text-decoration: none;
  color: inherit;
}

.stat-value {
  font-size: 1.5rem;
  font-weight: 700;
  color: var(--color-primary);
}

.stat-label {
  font-size: 0.875rem;
  color: var(--color-text-muted);
}

.profile-sections {
  display: grid;
  gap: 1.5rem;
}

.section-card {
  padding: 2rem;
  background-color: var(--color-surface);
  border-radius: 1rem;
  box-shadow: var(--shadow-sm);
}

.section-card h2 {
  margin: 0 0 1.5rem;
  font-size: 1.5rem;
}

.profile-form {
  display: grid;
  gap: 1.25rem;
}

.field {
  display: grid;
  gap: 0.5rem;
  font-size: 0.9rem;
}

.field input,
.field textarea {
  width: 100%;
  border-radius: 0.6rem;
  border: 1px solid var(--color-border);
  padding: 0.75rem 1rem;
  font: inherit;
  resize: vertical;
  background-color: var(--color-background);
}

.field input:focus,
.field textarea:focus {
  outline: 2px solid var(--color-primary-soft);
  outline-offset: 1px;
}

.field-hint {
  font-size: 0.8rem;
  color: var(--color-text-muted);
}

.form-actions {
  display: flex;
  gap: 1rem;
  margin-top: 0.5rem;
}

.btn-save,
.btn-cancel {
  padding: 0.6rem 1.4rem;
  border-radius: 999px;
  border: none;
  font-weight: 600;
  cursor: pointer;
  transition: transform 0.2s ease;
}

.btn-save {
  background-color: var(--color-primary);
  color: #fff;
}

.btn-save:hover:not(:disabled) {
  transform: translateY(-1px);
  background-color: rgba(99, 102, 241, 0.9);
}

.btn-save:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.btn-cancel {
  background-color: var(--color-surface);
  color: var(--color-text);
  border: 1px solid var(--color-border);
}

.btn-cancel:hover:not(:disabled) {
  background-color: var(--color-border);
}

.error {
  margin: 0;
  padding: 0.75rem;
  border-radius: 0.5rem;
  background-color: rgba(239, 68, 68, 0.1);
  color: var(--color-error);
  font-size: 0.875rem;
}

.success {
  margin: 0;
  padding: 0.75rem;
  border-radius: 0.5rem;
  background-color: rgba(34, 197, 94, 0.1);
  color: #22c55e;
  font-size: 0.875rem;
}

.quick-actions {
  display: grid;
  gap: 1rem;
}

.action-link {
  display: flex;
  gap: 1rem;
  padding: 1rem;
  border-radius: 0.75rem;
  background-color: var(--color-background);
  border: 1px solid var(--color-border);
  text-decoration: none;
  color: inherit;
  transition: transform 0.2s ease, box-shadow 0.2s ease;
}

.action-link:hover {
  transform: translateY(-2px);
  box-shadow: var(--shadow-md);
}

.action-link span {
  font-size: 1.5rem;
}

.action-link strong {
  display: block;
  margin-bottom: 0.25rem;
  color: var(--color-text);
}

.action-link p {
  margin: 0;
  font-size: 0.875rem;
  color: var(--color-text-muted);
}

.account-info {
  display: grid;
  gap: 1rem;
}

.info-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0.75rem 0;
  border-bottom: 1px solid var(--color-border);
}

.info-item:last-child {
  border-bottom: none;
}

.info-label {
  font-weight: 600;
  color: var(--color-text-muted);
}

.info-value {
  color: var(--color-text);
}

.info-value--mono {
  font-family: monospace;
  font-size: 0.875rem;
}

@media (max-width: 640px) {
  .profile-header {
    flex-direction: column;
    align-items: flex-start;
  }

  .profile-stats {
    flex-direction: column;
    gap: 1rem;
  }

  .form-actions {
    flex-direction: column;
  }

  .info-item {
    flex-direction: column;
    align-items: flex-start;
    gap: 0.25rem;
  }
}
</style>

