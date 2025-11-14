import { createRouter, createWebHistory } from 'vue-router'
import { authState, initAuth } from '@/stores/auth'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: '/',
      name: 'home',
      component: () => import('@/pages/HomePage.vue'),
    },
    {
      path: '/posts/:slug',
      name: 'post',
      component: () => import('@/pages/PostPage.vue'),
      props: true,
    },
    {
      path: '/about',
      name: 'about',
      component: () => import('@/pages/AboutPage.vue'),
    },
    {
      path: '/auth/login',
      name: 'login',
      component: () => import('@/pages/LoginPage.vue'),
      meta: { authRoute: true },
    },
    {
      path: '/auth/register',
      name: 'register',
      component: () => import('@/pages/RegisterPage.vue'),
      meta: { authRoute: true },
    },
    {
      path: '/posts/new',
      name: 'new-post',
      component: () => import('@/pages/EditPostPage.vue'),
      meta: { requiresAuth: true },
    },
    {
      path: '/posts/edit/:id',
      name: 'edit-post',
      component: () => import('@/pages/EditPostPage.vue'),
      meta: { requiresAuth: true },
    },
    {
      path: '/my-posts',
      name: 'my-posts',
      component: () => import('@/pages/MyPostsPage.vue'),
      meta: { requiresAuth: true },
    },
    {
      path: '/profile',
      name: 'profile',
      component: () => import('@/pages/ProfilePage.vue'),
      meta: { requiresAuth: true },
    },
    {
      path: '/authors',
      name: 'authors',
      component: () => import('@/pages/AuthorsPage.vue'),
    },
    {
      path: '/authors/:id',
      name: 'author',
      component: () => import('@/pages/AuthorPage.vue'),
      props: true,
    },
    {
      path: '/categories',
      name: 'categories',
      component: () => import('@/pages/CategoriesPage.vue'),
    },
    {
      path: '/categories/:id',
      name: 'category',
      component: () => import('@/pages/CategoryPage.vue'),
      props: true,
    },
    {
      path: '/tags/:slug',
      name: 'tag',
      component: () => import('@/pages/TagPage.vue'),
      props: true,
    },
    {
      path: '/archive',
      name: 'archive',
      component: () => import('@/pages/ArchivePage.vue'),
    },
    {
      path: '/stats',
      name: 'stats',
      component: () => import('@/pages/StatsPage.vue'),
    },
    {
      path: '/links',
      name: 'links',
      component: () => import('@/pages/LinksPage.vue'),
    },
    {
      path: '/links/manage',
      name: 'links-manage',
      component: () => import('@/pages/LinksManagePage.vue'),
      meta: { requiresAuth: true },
    },
    {
      path: '/:pathMatch(.*)*',
      name: 'not-found',
      component: () => import('@/pages/NotFoundPage.vue'),
    },
  ],
  scrollBehavior() {
    return { top: 0 }
  },
})

router.beforeEach(async (to) => {
  // 等待认证初始化完成
  await initAuth()

  const isLoggedIn = Boolean(authState.currentUser.value)

  console.log('Route guard:', {
    path: to.path,
    requiresAuth: to.meta.requiresAuth,
    isLoggedIn,
    currentUser: authState.currentUser.value?.email || 'null',
  })

  // 如果需要认证但未登录，重定向到登录页
  if (to.meta.requiresAuth && !isLoggedIn) {
    console.log('Redirecting to login: not authenticated')
    return {
      name: 'login',
      query: { redirect: to.fullPath },
    }
  }

  // 如果已登录但访问登录/注册页，重定向到首页
  if (to.meta.authRoute && isLoggedIn) {
    console.log('Redirecting to home: already authenticated')
    return { name: 'home' }
  }

  // 移除 dashboard 路由的重定向（如果存在）
  if (to.path === '/dashboard') {
    return { name: 'home' }
  }

  return true
})

export default router
