<template>
  <section class="edit-post">
    <header class="edit-post__header">
      <button class="back" type="button" @click="goBack">← 返回</button>
      <h1>{{ isEdit ? '编辑文章' : '写新文章' }}</h1>
    </header>

    <form class="edit-post__form" @submit.prevent="handleSubmit">
      <div class="form-group">
        <label for="title">标题 *</label>
        <input
          id="title"
          v-model="form.title"
          type="text"
          placeholder="输入文章标题"
          required
          @input="generateSlug"
        />
      </div>

      <div class="form-group">
        <label for="slug">URL 别名</label>
        <input
          id="slug"
          v-model="form.slug"
          type="text"
          placeholder="自动生成（可手动修改）"
          required
        />
        <small>用于生成文章链接，建议使用英文和连字符</small>
      </div>

      <div class="form-row">
        <div class="form-group">
          <label for="category">分类</label>
          <select id="category" v-model="form.category_id">
            <option :value="null">选择分类</option>
            <option v-for="category in categories" :key="category.id" :value="category.id">
              {{ category.name }}
            </option>
          </select>
        </div>

        <div class="form-group">
          <label for="cover_image">封面图片 URL（可选）</label>
          <input
            id="cover_image"
            v-model="form.cover_image"
            type="url"
            placeholder="https://example.com/image.jpg"
          />
        </div>
      </div>

      <div class="form-group">
        <label for="excerpt">摘要</label>
        <textarea
          id="excerpt"
          v-model="form.excerpt"
          rows="3"
          placeholder="文章摘要，会显示在文章列表中"
        ></textarea>
      </div>

      <div class="form-group">
        <label for="content">正文 *</label>
        <MarkdownEditor v-model="form.content" placeholder="开始写作吧...支持 Markdown 语法" />
        <small>支持 Markdown 语法，可以使用工具栏快速插入格式</small>
      </div>

      <div class="form-group">
        <label for="status">文章状态</label>
        <select id="status" v-model="form.status">
          <option value="draft">草稿</option>
          <option value="published">发布</option>
          <option value="private">私密</option>
        </select>
        <small>私密文章只有作者本人可以查看</small>
      </div>

      <div v-if="errorMessage" class="error-message">{{ errorMessage }}</div>

      <div class="form-actions">
        <button
          type="button"
          class="btn btn--secondary"
          :disabled="saving"
          @click="handleSaveDraft"
        >
          {{ saving ? '保存中...' : '保存草稿' }}
        </button>
        <button type="submit" class="btn btn--primary" :disabled="saving">
          {{ saving ? '保存中...' : form.status === 'published' ? '发布文章' : form.status === 'private' ? '保存为私密' : '保存草稿' }}
        </button>
      </div>
    </form>
  </section>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { supabase } from '@/lib/supabaseClient'
import { useAuthStore } from '@/stores/auth'
import MarkdownEditor from '@/components/MarkdownEditor.vue'
import type { Category, Post } from '@/types'

const router = useRouter()
const route = useRoute()
const { currentUser } = useAuthStore()

const isEdit = ref(false)
const postId = ref<string | null>(null)
const categories = ref<Category[]>([])
const saving = ref(false)
const errorMessage = ref<string | null>(null)

const form = ref({
  title: '',
  slug: '',
  category_id: null as number | null,
  cover_image: '',
  excerpt: '',
  content: '',
  status: 'draft' as 'draft' | 'published' | 'private',
})

// 从标题生成 slug
const generateSlug = () => {
  if (!form.value.slug || form.value.slug === slugFromTitle(form.value.title)) {
    form.value.slug = slugFromTitle(form.value.title)
  }
}

const slugFromTitle = (title: string): string => {
  return title
    .toLowerCase()
    .replace(/[^\w\s-]/g, '') // 移除特殊字符
    .replace(/\s+/g, '-') // 空格替换为连字符
    .replace(/-+/g, '-') // 多个连字符合并为一个
    .trim()
}

// 加载分类
const loadCategories = async () => {
  const { data, error } = await supabase.from('categories').select('*').order('name')

  if (error) {
    console.error('Failed to load categories:', error)
  } else {
    categories.value = data ?? []
  }
}

// 加载文章（编辑模式）
const loadPost = async (id: string) => {
  const { data, error } = await supabase
    .from('posts')
    .select('*')
    .eq('id', id)
    .eq('author_id', currentUser.value!.id)
    .maybeSingle()

  if (error) {
    errorMessage.value = `加载失败: ${error.message}`
    return
  }

  if (!data) {
    errorMessage.value = '文章不存在或无权访问'
    return
  }

  form.value = {
    title: data.title,
    slug: data.slug,
    category_id: data.category_id,
    cover_image: data.cover_image || '',
    excerpt: data.excerpt || '',
    content: data.content || '',
    status: (data.status as 'draft' | 'published' | 'private') || 'draft',
  }
}

// 保存草稿
const handleSaveDraft = async () => {
  if (!currentUser.value) {
    errorMessage.value = '请先登录'
    return
  }

  if (!form.value.title.trim()) {
    errorMessage.value = '请输入文章标题'
    return
  }

  saving.value = true
  errorMessage.value = null

  try {
    const postData = {
      author_id: currentUser.value.id,
      title: form.value.title.trim(),
      slug: form.value.slug.trim() || slugFromTitle(form.value.title),
      category_id: form.value.category_id || null,
      cover_image: form.value.cover_image.trim() || null,
      excerpt: form.value.excerpt.trim() || null,
      content: form.value.content.trim() || null,
      status: 'draft',
      published_at: null, // 草稿不设置发布时间
      updated_at: new Date().toISOString(),
    }

    if (isEdit.value && postId.value) {
      // 更新文章
      const { error } = await supabase.from('posts').update(postData).eq('id', postId.value)

      if (error) throw error
    } else {
      // 创建新文章
      const { error } = await supabase.from('posts').insert(postData)

      if (error) throw error
    }

    alert('草稿已保存')
    router.push({ name: 'home' })
  } catch (err: any) {
    console.error('Save draft error:', err)
    errorMessage.value = err?.message || '保存失败，请稍后重试'
  } finally {
    saving.value = false
  }
}

// 发布文章
const handleSubmit = async () => {
  if (!currentUser.value) {
    errorMessage.value = '请先登录'
    return
  }

  if (!form.value.title.trim() || !form.value.content.trim()) {
    errorMessage.value = '请填写标题和正文'
    return
  }

  saving.value = true
  errorMessage.value = null

  try {
    const isPublishing = form.value.status === 'published'
    const postData = {
      author_id: currentUser.value.id,
      title: form.value.title.trim(),
      slug: form.value.slug.trim() || slugFromTitle(form.value.title),
      category_id: form.value.category_id || null,
      cover_image: form.value.cover_image.trim() || null,
      excerpt: form.value.excerpt.trim() || null,
      content: form.value.content.trim(),
      status: form.value.status,
      published_at: isPublishing ? new Date().toISOString() : null,
      updated_at: new Date().toISOString(),
    }

    if (isEdit.value && postId.value) {
      // 更新文章
      const { error } = await supabase.from('posts').update(postData).eq('id', postId.value)

      if (error) throw error

      router.push({ name: 'post', params: { slug: form.value.slug } })
    } else {
      // 创建新文章
      const { data, error } = await supabase.from('posts').insert(postData).select().single()

      if (error) throw error

      router.push({ name: 'post', params: { slug: data.slug } })
    }
  } catch (err: any) {
    console.error('Publish error:', err)
    errorMessage.value = err?.message || '发布失败，请稍后重试'
  } finally {
    saving.value = false
  }
}

const goBack = () => {
  router.push({ name: 'home' })
}

onMounted(async () => {
  if (!currentUser.value) {
    router.push({ name: 'login' })
    return
  }

  await loadCategories()

  // 检查是否是编辑模式（从路由参数获取 id）
  const id = route.params.id as string | undefined
  if (id && id !== 'new') {
    isEdit.value = true
    postId.value = id
    await loadPost(id)
  }
})
</script>

<style scoped>
.edit-post {
  max-width: 800px;
  margin: 0 auto;
}

.edit-post__header {
  margin-bottom: 2rem;
}

.back {
  margin-bottom: 1rem;
  border: none;
  background: none;
  color: var(--color-primary);
  font-weight: 600;
  cursor: pointer;
  padding: 0;
}

.edit-post__header h1 {
  margin: 0;
  font-size: 2rem;
}

.edit-post__form {
  display: grid;
  gap: 1.5rem;
}

.form-group {
  display: grid;
  gap: 0.5rem;
}

.form-group label {
  font-weight: 600;
  font-size: 0.95rem;
}

.form-group input,
.form-group textarea,
.form-group select {
  width: 100%;
  padding: 0.75rem 1rem;
  border-radius: 0.75rem;
  border: 1px solid var(--color-border);
  font: inherit;
  background-color: var(--color-surface);
  transition: border-color 0.2s ease;
}

.form-group input:focus,
.form-group textarea:focus,
.form-group select:focus {
  outline: 2px solid var(--color-primary-soft);
  outline-offset: 2px;
  border-color: var(--color-primary);
}

.form-group textarea {
  resize: vertical;
  font-family: inherit;
  line-height: 1.6;
}

.form-group small {
  font-size: 0.85rem;
  color: var(--color-text-muted);
}

.form-row {
  display: grid;
  gap: 1.5rem;
}

@media (min-width: 640px) {
  .form-row {
    grid-template-columns: 1fr 1fr;
  }
}

.error-message {
  padding: 1rem;
  border-radius: 0.75rem;
  background-color: rgba(239, 68, 68, 0.1);
  color: var(--color-error);
  font-size: 0.9rem;
}

.form-actions {
  display: flex;
  gap: 1rem;
  justify-content: flex-end;
  padding-top: 1rem;
  border-top: 1px solid var(--color-border);
}

.btn {
  padding: 0.75rem 1.5rem;
  border-radius: 0.75rem;
  border: none;
  font-weight: 600;
  cursor: pointer;
  transition: transform 0.2s ease, opacity 0.2s ease;
}

.btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.btn:not(:disabled):hover {
  transform: translateY(-1px);
}

.btn--primary {
  background-color: var(--color-primary);
  color: #fff;
}

.btn--secondary {
  background-color: var(--color-surface);
  color: var(--color-text);
  border: 1px solid var(--color-border);
}
</style>

