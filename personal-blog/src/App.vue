<template>
  <div class="layout">
    <ReadingProgress />
    <header class="layout__header">
      <nav class="nav">
        <RouterLink class="nav__brand" to="/">
          {{ blogTitle }}
        </RouterLink>
        <div class="nav__content">
          <div class="nav__links">
            <RouterLink class="nav__link" to="/">首页</RouterLink>
            <RouterLink class="nav__link" to="/categories">分类</RouterLink>
            <RouterLink class="nav__link" to="/archive">归档</RouterLink>
            <RouterLink class="nav__link" to="/stats">统计</RouterLink>
            <RouterLink class="nav__link" to="/links">友链</RouterLink>
            <RouterLink class="nav__link" to="/authors">作者</RouterLink>
            <RouterLink class="nav__link" to="/about">关于</RouterLink>
          </div>
          <div class="nav__actions">
            <div v-if="isAuthenticated" class="nav__user-links">
              <RouterLink class="nav__link" to="/my-posts">我的文章</RouterLink>
              <RouterLink class="nav__link" to="/profile">个人中心</RouterLink>
            </div>
            <div class="nav__controls">
              <FontSizeControl />
              <ThemeToggle />
            </div>
            <div class="nav__auth">
              <RouterLink
                v-if="isAuthenticated"
                class="nav__link nav__link--primary"
                to="/posts/new"
              >
                写文章
              </RouterLink>
              <button
                v-if="isAuthenticated"
                class="nav__action"
                type="button"
                @click="handleSignOut"
              >
                退出
              </button>
              <template v-else>
                <RouterLink class="nav__link nav__link--auth" to="/auth/login">登录</RouterLink>
                <RouterLink class="nav__link nav__link--auth nav__link--primary" to="/auth/register">
                  注册
                </RouterLink>
              </template>
            </div>
          </div>
        </div>
      </nav>
    </header>

    <main class="layout__content">
      <RouterView v-slot="{ Component, route }">
        <Transition name="fade" mode="out-in">
          <component :is="Component" :key="route.fullPath" />
        </Transition>
      </RouterView>
    </main>

    <footer class="layout__footer">
      <p>© {{ currentYear }} {{ blogTitle }}. Built with Vue & Supabase.</p>
    </footer>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import ThemeToggle from '@/components/ThemeToggle.vue'
import FontSizeControl from '@/components/FontSizeControl.vue'
import ReadingProgress from '@/components/ReadingProgress.vue'

const currentYear = computed(() => new Date().getFullYear())

const router = useRouter()
const { isAuthenticated, signOut, profile } = useAuthStore()

// 博客标题：优先使用用户的 full_name，否则使用 username，最后使用默认值
const blogTitle = computed(() => {
  if (profile.value?.full_name) {
    return `${profile.value.full_name} 的博客`
  }
  if (profile.value?.username) {
    return `${profile.value.username} 的博客`
  }
  return '我的博客'
})

const handleSignOut = async () => {
  try {
    await signOut()
    router.push({ name: 'home' })
  } catch (error) {
    console.error('Sign out failed', error)
  }
}
</script>

<style scoped>
.layout {
  min-height: 100vh;
  display: grid;
  grid-template-rows: auto 1fr auto;
  background: var(--color-background);
  color: var(--color-text);
}

.layout__header {
  position: sticky;
  top: 0;
  z-index: 10;
  background-color: var(--color-surface);
  border-bottom: 1px solid var(--color-border);
}

.nav {
  margin: 0 auto;
  max-width: 1200px;
  padding: 0.875rem 1.5rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 2rem;
}

.nav__brand {
  font-weight: 700;
  font-size: 1.3rem;
  color: inherit;
  text-decoration: none;
  white-space: nowrap;
  transition: color 0.2s ease;
}

.nav__brand:hover {
  color: var(--color-primary);
}

.nav__content {
  flex: 1;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 2rem;
  min-width: 0;
}

.nav__links {
  display: flex;
  gap: 0.5rem;
  align-items: center;
  flex-wrap: wrap;
}

.nav__link {
  text-decoration: none;
  color: var(--color-text-muted);
  font-weight: 500;
  font-size: 0.9rem;
  padding: 0.5rem 0.75rem;
  border-radius: 0.5rem;
  transition: all 0.2s ease;
  white-space: nowrap;
}

.nav__link:hover {
  color: var(--color-primary);
  background-color: var(--color-primary-soft);
}

.nav__link.router-link-active {
  color: var(--color-primary);
  background-color: var(--color-primary-soft);
  font-weight: 600;
}

.nav__actions {
  display: flex;
  align-items: center;
  gap: 1rem;
  flex-shrink: 0;
}

.nav__user-links {
  display: flex;
  gap: 0.5rem;
  align-items: center;
  padding-right: 1rem;
  border-right: 1px solid var(--color-border);
}

.nav__controls {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding-right: 1rem;
  border-right: 1px solid var(--color-border);
}

.nav__auth {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.nav__link--primary {
  background-color: var(--color-primary);
  color: #fff !important;
  padding: 0.5rem 1.25rem;
  border-radius: 0.5rem;
  font-weight: 600;
  font-size: 0.9rem;
}

.nav__link--primary:hover {
  background-color: rgba(99, 102, 241, 0.9);
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(99, 102, 241, 0.3);
}

.nav__link--auth {
  font-size: 0.9rem;
}

.nav__action {
  border: none;
  background: transparent;
  color: var(--color-text-muted);
  padding: 0.5rem 0.75rem;
  border-radius: 0.5rem;
  font-weight: 500;
  font-size: 0.9rem;
  cursor: pointer;
  transition: all 0.2s ease;
}

.nav__action:hover {
  background-color: rgba(239, 68, 68, 0.1);
  color: var(--color-error);
}

@media (max-width: 1024px) {
  .nav {
    padding: 0.875rem 1rem;
    gap: 1rem;
  }

  .nav__content {
    gap: 1rem;
  }

  .nav__links {
    gap: 0.25rem;
  }

  .nav__link {
    padding: 0.4rem 0.5rem;
    font-size: 0.85rem;
  }

  .nav__user-links {
    display: none;
  }
}

@media (max-width: 768px) {
  .nav {
    flex-wrap: wrap;
  }

  .nav__content {
    flex-direction: column;
    align-items: flex-start;
    width: 100%;
    gap: 1rem;
  }

  .nav__links {
    width: 100%;
    justify-content: flex-start;
    overflow-x: auto;
    padding-bottom: 0.5rem;
    -webkit-overflow-scrolling: touch;
    scrollbar-width: none;
  }

  .nav__links::-webkit-scrollbar {
    display: none;
  }

  .nav__actions {
    width: 100%;
    justify-content: space-between;
    padding-top: 0.75rem;
    border-top: 1px solid var(--color-border);
  }

  .nav__user-links,
  .nav__controls {
    border-right: none;
    padding-right: 0;
  }
}

.layout__content {
  max-width: 960px;
  width: 100%;
  margin: 2rem auto;
  padding: 0 1rem 4rem;
}

.layout__footer {
  padding: 1.5rem;
  text-align: center;
  font-size: 0.875rem;
  color: var(--color-text-muted);
}

.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.25s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>
