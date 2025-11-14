<template>
  <section class="dashboard">
    <header class="dashboard__header">
      <h1>管理后台</h1>
      <p>管理你的博客内容、查看数据统计和常用操作入口。</p>
    </header>

    <div class="dashboard__grid">
      <article class="card">
        <h2>欢迎回来，{{ displayName }} 👋</h2>
        <p>
          这里是你的博客管理后台。你可以在这里管理文章、查看统计数据，或者快速跳转到其他页面。
        </p>
        <RouterLink class="card__link" :to="{ name: 'home' }">查看博客首页</RouterLink>
      </article>

      <article class="card">
        <h3>快速操作</h3>
        <ul class="quick">
          <li>
            <RouterLink :to="{ name: 'home' }">浏览文章列表</RouterLink>
          </li>
          <li>
            <RouterLink :to="{ name: 'about' }">查看关于页面</RouterLink>
          </li>
          <li>
            <a href="https://app.supabase.com" target="_blank" rel="noreferrer">打开 Supabase 控制台</a>
          </li>
        </ul>
      </article>

      <article class="card">
        <h3>内容管理</h3>
        <p>
          当前博客内容存储在本地文件中。如需添加新文章，可以编辑 <code>src/lib/blogContent.ts</code> 文件。未来可以扩展为通过 Supabase 数据库管理文章内容。
        </p>
      </article>
    </div>
  </section>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useAuthStore } from '@/stores/auth'

const { profile, currentUser } = useAuthStore()

const displayName = computed(() => profile.value?.full_name ?? profile.value?.username ?? currentUser.value?.email ?? '管理员')
</script>

<style scoped>
.dashboard {
  display: grid;
  gap: 2rem;
}

.dashboard__header {
  text-align: left;
}

.dashboard__header h1 {
  margin-bottom: 0.5rem;
}

.dashboard__grid {
  display: grid;
  gap: 1.5rem;
}

@media (min-width: 960px) {
  .dashboard__grid {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}

.card {
  padding: 2rem;
  border-radius: 1.5rem;
  background-color: var(--color-surface);
  box-shadow: var(--shadow-sm);
  display: grid;
  gap: 1rem;
  align-content: start;
}

.card__link {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  width: fit-content;
  padding: 0.6rem 1.2rem;
  border-radius: 999px;
  background-color: rgba(99, 102, 241, 0.12);
  color: var(--color-primary);
  text-decoration: none;
  font-weight: 600;
}

.quick {
  list-style: none;
  padding: 0;
  margin: 0;
  display: grid;
  gap: 0.75rem;
}

.quick a {
  color: inherit;
  text-decoration: none;
  font-weight: 500;
}

.quick a:hover {
  color: var(--color-primary);
}

.card code {
  padding: 0.2rem 0.4rem;
  border-radius: 0.25rem;
  background-color: rgba(99, 102, 241, 0.1);
  color: var(--color-primary);
  font-family: 'Courier New', monospace;
  font-size: 0.9em;
}
</style>
