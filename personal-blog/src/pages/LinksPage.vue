<template>
  <section class="links-page">
    <header class="page-header">
      <h1>友情链接</h1>
      <p class="page-subtitle">与志同道合的朋友们互相链接，共同成长。</p>
      <RouterLink v-if="isAuthenticated" class="btn-manage" to="/links/manage">
        管理友链
      </RouterLink>
    </header>

    <div v-if="loading" class="state">正在加载友链...</div>
    <div v-else-if="errorMessage" class="state state--error">
      {{ errorMessage }}
      <button class="retry" type="button" @click="fetchLinks">重试</button>
    </div>
    <div v-else-if="links.length" class="links-grid">
      <article v-for="link in links" :key="link.id" class="link-card">
        <div class="link-card__header">
          <a
            v-if="link.logo_url"
            :href="link.url"
            target="_blank"
            rel="noopener noreferrer"
            class="link-card__logo"
          >
            <img :src="link.logo_url" :alt="link.name" />
          </a>
          <div class="link-card__info">
            <a
              :href="link.url"
              target="_blank"
              rel="noopener noreferrer"
              class="link-card__name"
            >
              {{ link.name }}
            </a>
            <p v-if="link.description" class="link-card__description">{{ link.description }}</p>
          </div>
        </div>
        <div v-if="link.category" class="link-card__category">{{ link.category }}</div>
      </article>
    </div>
    <div v-else class="state">还没有友链，快来添加第一个吧！</div>
  </section>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { RouterLink } from 'vue-router'
import { supabase } from '@/lib/supabaseClient'
import { useAuthStore } from '@/stores/auth'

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

const { isAuthenticated } = useAuthStore()

const links = ref<Link[]>([])
const loading = ref(true)
const errorMessage = ref<string | null>(null)

const fetchLinks = async () => {
  loading.value = true
  errorMessage.value = null

  try {
    const { data, error } = await supabase
      .from('links')
      .select('*')
      .eq('is_active', true)
      .order('sort_order', { ascending: true })
      .order('created_at', { ascending: false })

    if (error) {
      console.error('Failed to fetch links:', error)
      errorMessage.value = error.message
      links.value = []
    } else {
      links.value = data ?? []
    }
  } catch (err: any) {
    console.error('Unexpected error:', err)
    errorMessage.value = err?.message || '加载友链失败，请稍后重试'
    links.value = []
  } finally {
    loading.value = false
  }
}

onMounted(fetchLinks)
</script>

<style scoped>
.links-page {
  display: grid;
  gap: 2rem;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 1rem;
  margin-bottom: 1rem;
}

.page-header h1 {
  margin-bottom: 0.5rem;
  font-size: 2.1rem;
}

.page-subtitle {
  margin: 0;
  color: var(--color-text-muted);
}

.btn-manage {
  padding: 0.6rem 1.2rem;
  border-radius: 999px;
  background-color: var(--color-primary);
  color: #fff;
  text-decoration: none;
  font-weight: 600;
  white-space: nowrap;
  transition: transform 0.2s ease, background-color 0.2s ease;
}

.btn-manage:hover {
  transform: translateY(-1px);
  background-color: rgba(99, 102, 241, 0.9);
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

.links-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 1.5rem;
}

.link-card {
  padding: 1.5rem;
  border-radius: 0.75rem;
  background-color: var(--color-surface);
  box-shadow: var(--shadow-sm);
  transition: transform 0.2s ease, box-shadow 0.2s ease;
}

.link-card:hover {
  transform: translateY(-2px);
  box-shadow: var(--shadow-md);
}

.link-card__header {
  display: flex;
  gap: 1rem;
  align-items: flex-start;
  margin-bottom: 1rem;
}

.link-card__logo {
  flex-shrink: 0;
  width: 48px;
  height: 48px;
  border-radius: 0.5rem;
  overflow: hidden;
  background-color: var(--color-background);
}

.link-card__logo img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.link-card__info {
  flex: 1;
  min-width: 0;
}

.link-card__name {
  display: block;
  font-size: 1.1rem;
  font-weight: 600;
  color: var(--color-text);
  text-decoration: none;
  margin-bottom: 0.5rem;
}

.link-card__name:hover {
  color: var(--color-primary);
  text-decoration: underline;
}

.link-card__description {
  margin: 0;
  font-size: 0.9rem;
  color: var(--color-text-muted);
  line-height: 1.5;
}

.link-card__category {
  display: inline-block;
  padding: 0.25rem 0.75rem;
  border-radius: 999px;
  background-color: var(--color-primary-soft);
  color: var(--color-primary);
  font-size: 0.8rem;
  font-weight: 500;
}

@media (max-width: 640px) {
  .page-header {
    flex-direction: column;
  }

  .links-grid {
    grid-template-columns: 1fr;
  }
}
</style>

