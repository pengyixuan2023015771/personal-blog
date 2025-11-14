<template>
  <section class="links-manage">
    <header class="page-header">
      <button class="back" type="button" @click="goBack">← 返回</button>
      <h1>管理友情链接</h1>
    </header>

    <form class="link-form" @submit.prevent="handleSubmit">
      <div class="form-group">
        <label for="name">链接名称 *</label>
        <input id="name" v-model="form.name" type="text" placeholder="例如：我的博客" required />
      </div>

      <div class="form-group">
        <label for="url">链接地址 *</label>
        <input
          id="url"
          v-model="form.url"
          type="url"
          placeholder="https://example.com"
          required
        />
      </div>

      <div class="form-group">
        <label for="description">描述</label>
        <textarea
          id="description"
          v-model="form.description"
          rows="3"
          placeholder="简短描述这个网站..."
        ></textarea>
      </div>

      <div class="form-group">
        <label for="logo_url">Logo URL</label>
        <input
          id="logo_url"
          v-model="form.logo_url"
          type="url"
          placeholder="https://example.com/logo.png"
        />
      </div>

      <div class="form-group">
        <label for="category">分类</label>
        <input
          id="category"
          v-model="form.category"
          type="text"
          placeholder="例如：技术博客"
        />
      </div>

      <div class="form-group">
        <label for="sort_order">排序</label>
        <input
          id="sort_order"
          v-model.number="form.sort_order"
          type="number"
          min="0"
          placeholder="数字越小越靠前"
        />
      </div>

      <div class="form-group">
        <label>
          <input v-model="form.is_active" type="checkbox" />
          启用
        </label>
      </div>

      <div v-if="errorMessage" class="error-message">{{ errorMessage }}</div>

      <div class="form-actions">
        <button type="button" class="btn btn--secondary" @click="goBack">取消</button>
        <button type="submit" class="btn btn--primary" :disabled="saving">
          {{ saving ? '保存中...' : isEdit ? '更新' : '添加' }}
        </button>
      </div>
    </form>

    <section class="links-list">
      <h2>现有友链</h2>
      <div v-if="linksLoading" class="state">正在加载...</div>
      <div v-else-if="links.length" class="links-table">
        <table>
          <thead>
            <tr>
              <th>名称</th>
              <th>URL</th>
              <th>分类</th>
              <th>状态</th>
              <th>操作</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="link in links" :key="link.id">
              <td>{{ link.name }}</td>
              <td>
                <a :href="link.url" target="_blank" rel="noopener noreferrer">{{ link.url }}</a>
              </td>
              <td>{{ link.category || '-' }}</td>
              <td>
                <span :class="link.is_active ? 'status-active' : 'status-inactive'">
                  {{ link.is_active ? '启用' : '禁用' }}
                </span>
              </td>
              <td>
                <button
                  class="btn-edit"
                  type="button"
                  @click="editLink(link)"
                  title="编辑"
                >
                  编辑
                </button>
                <button
                  class="btn-delete"
                  type="button"
                  @click="deleteLink(link)"
                  title="删除"
                >
                  删除
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <div v-else class="state">还没有友链</div>
    </section>
  </section>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { supabase } from '@/lib/supabaseClient'

interface Link {
  id: number
  name: string
  url: string
  description: string | null
  logo_url: string | null
  category: string | null
  sort_order: number
  is_active: boolean
  created_at: string
  updated_at: string
}

const router = useRouter()

const links = ref<Link[]>([])
const linksLoading = ref(true)
const saving = ref(false)
const errorMessage = ref<string | null>(null)
const isEdit = ref(false)
const editingId = ref<number | null>(null)

const form = ref({
  name: '',
  url: '',
  description: '',
  logo_url: '',
  category: '',
  sort_order: 0,
  is_active: true,
})

const fetchLinks = async () => {
  linksLoading.value = true
  try {
    const { data, error } = await supabase
      .from('links')
      .select('*')
      .order('sort_order', { ascending: true })
      .order('created_at', { ascending: false })

    if (error) throw error
    links.value = data ?? []
  } catch (err: any) {
    console.error('Failed to fetch links:', err)
  } finally {
    linksLoading.value = false
  }
}

const handleSubmit = async () => {
  saving.value = true
  errorMessage.value = null

  try {
    const linkData = {
      name: form.value.name.trim(),
      url: form.value.url.trim(),
      description: form.value.description.trim() || null,
      logo_url: form.value.logo_url.trim() || null,
      category: form.value.category.trim() || null,
      sort_order: form.value.sort_order || 0,
      is_active: form.value.is_active,
      updated_at: new Date().toISOString(),
    }

    if (isEdit.value && editingId.value) {
      const { error } = await supabase
        .from('links')
        .update(linkData)
        .eq('id', editingId.value)

      if (error) throw error
    } else {
      const { error } = await supabase.from('links').insert(linkData)
      if (error) throw error
    }

    resetForm()
    await fetchLinks()
  } catch (err: any) {
    console.error('Save link error:', err)
    errorMessage.value = err?.message || '保存失败，请稍后重试'
  } finally {
    saving.value = false
  }
}

const editLink = (link: Link) => {
  isEdit.value = true
  editingId.value = link.id
  form.value = {
    name: link.name,
    url: link.url,
    description: link.description || '',
    logo_url: link.logo_url || '',
    category: link.category || '',
    sort_order: link.sort_order,
    is_active: link.is_active,
  }
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

const deleteLink = async (link: Link) => {
  if (!confirm(`确定要删除友链"${link.name}"吗？`)) return

  try {
    const { error } = await supabase.from('links').delete().eq('id', link.id)
    if (error) throw error
    await fetchLinks()
  } catch (err: any) {
    alert(`删除失败：${err?.message || '未知错误'}`)
  }
}

const resetForm = () => {
  isEdit.value = false
  editingId.value = null
  form.value = {
    name: '',
    url: '',
    description: '',
    logo_url: '',
    category: '',
    sort_order: 0,
    is_active: true,
  }
}

const goBack = () => {
  router.push({ name: 'links' })
}

onMounted(fetchLinks)
</script>

<style scoped>
.links-manage {
  display: grid;
  gap: 2rem;
}

.page-header {
  display: flex;
  align-items: center;
  gap: 1rem;
  margin-bottom: 1rem;
}

.back {
  padding: 0.5rem 1rem;
  border: 1px solid var(--color-border);
  border-radius: 0.5rem;
  background-color: var(--color-surface);
  color: var(--color-text);
  cursor: pointer;
  font-size: 0.9rem;
}

.link-form {
  display: grid;
  gap: 1.5rem;
  padding: 2rem;
  background-color: var(--color-surface);
  border-radius: 0.75rem;
  box-shadow: var(--shadow-sm);
}

.form-group {
  display: grid;
  gap: 0.5rem;
}

.form-group label {
  font-weight: 500;
  color: var(--color-text);
}

.form-group input,
.form-group textarea {
  padding: 0.75rem;
  border: 1px solid var(--color-border);
  border-radius: 0.5rem;
  background-color: var(--color-background);
  color: var(--color-text);
}

.form-actions {
  display: flex;
  gap: 1rem;
  justify-content: flex-end;
}

.btn {
  padding: 0.6rem 1.4rem;
  border-radius: 999px;
  border: none;
  font-weight: 600;
  cursor: pointer;
  transition: transform 0.2s ease;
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

.links-list {
  padding: 2rem;
  background-color: var(--color-surface);
  border-radius: 0.75rem;
  box-shadow: var(--shadow-sm);
}

.links-table {
  overflow-x: auto;
}

.links-table table {
  width: 100%;
  border-collapse: collapse;
}

.links-table th,
.links-table td {
  padding: 0.75rem;
  text-align: left;
  border-bottom: 1px solid var(--color-border);
}

.links-table th {
  font-weight: 600;
  color: var(--color-text-muted);
}

.links-table a {
  color: var(--color-primary);
  text-decoration: none;
}

.links-table a:hover {
  text-decoration: underline;
}

.status-active {
  color: var(--color-primary);
  font-weight: 500;
}

.status-inactive {
  color: var(--color-text-muted);
}

.btn-edit,
.btn-delete {
  padding: 0.4rem 0.8rem;
  border: 1px solid var(--color-border);
  border-radius: 0.5rem;
  background-color: var(--color-background);
  color: var(--color-text);
  cursor: pointer;
  font-size: 0.875rem;
  margin-right: 0.5rem;
}

.btn-delete {
  color: var(--color-error);
  border-color: var(--color-error);
}

.btn-edit:hover {
  background-color: var(--color-primary-soft);
}

.btn-delete:hover {
  background-color: rgba(239, 68, 68, 0.1);
}
</style>

