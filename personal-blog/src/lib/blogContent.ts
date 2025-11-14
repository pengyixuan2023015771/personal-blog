import type { Category, Post, Profile } from '@/types'

const blogProfile: Profile = {
  id: 'profile-chen-zeyu',
  username: 'chenzeyu',
  full_name: '陈泽宇',
  avatar_url: null,
  bio: '前端开发者，热爱写作与摄影。专注于 Vue 生态、开发体验与独立产品。',
  created_at: '2024-01-01T08:00:00+08:00',
}

const blogCategories: Category[] = [
  {
    id: 1,
    name: '前端工程',
    description: 'Vue、TypeScript 与工程化实践笔记',
    created_at: '2024-02-10T10:00:00+08:00',
  },
  {
    id: 2,
    name: '生活习惯',
    description: '自我管理与远程工作的节奏',
    created_at: '2024-03-18T09:30:00+08:00',
  },
  {
    id: 3,
    name: '旅行摄影',
    description: '用镜头记录的路途与故事',
    created_at: '2024-05-05T15:20:00+08:00',
  },
]

const rawPosts: Array<Omit<Post, 'profiles' | 'categories'>> = [
  {
    id: 'post-rebuilding-personal-site',
    author_id: blogProfile.id,
    category_id: 1,
    title: '重构个人网站：从设计到上线',
    slug: 'rebuilding-personal-site',
    cover_image: null,
    excerpt: '记录一次完整的个人网站重构历程：信息架构、色彩系统、性能调优以及部署。',
    content: `今年我重新梳理了个人网站的定位，把它从"作品集"变成"数字花园"。第一件事是调整信息架构，把导航划分为文章、随笔和拍照记。之后我利用 Figma 重新设计组件库，确定配色和字体基调，让页面在暗色和浅色下都能保持统一气质。

在工程层面，我迁移到了 Vite + Vue 3 组合，并结合 UnoCSS 快速搭建样式体系。部署阶段采用 Netlify，配合 GitHub Actions 实现 Push 即发布。过程中最深的体会是：设计和开发并不是割裂的阶段，而是互相渗透、来回打磨的循环。`,
    status: 'published',
    published_at: '2025-02-16T20:30:00+08:00',
    created_at: '2025-02-14T09:45:00+08:00',
    updated_at: '2025-02-16T20:30:00+08:00',
  },
  {
    id: 'post-remote-work-checklist',
    author_id: blogProfile.id,
    category_id: 2,
    title: '远程工作的自我管理清单',
    slug: 'remote-work-checklist',
    cover_image: null,
    excerpt: '整理了一份远程工作时维持效率与身心状态的 checklist，帮助自己保持节奏。',
    content: `远程工作的最大挑战不是工具，而是节奏。我的每日 checklist 分成三个部分：起床后的热身、上午的深度工作、下午的沟通协作。起床后我会花 20 分钟做拉伸和阅读，避免直接打开电脑。上午挑一项最困难的任务在番茄钟里完成，期间关闭所有通知。

下午则用于沟通与复盘。我会在 Notion 中填写日报，记录今天的亮点与阻碍，并同步到团队频道。每周五的回顾则聚焦于健康、学习和社交，确保远程生活不是孤岛。`,
    status: 'published',
    published_at: '2025-01-28T09:15:00+08:00',
    created_at: '2025-01-25T17:10:00+08:00',
    updated_at: '2025-01-28T09:15:00+08:00',
  },
  {
    id: 'post-film-colors-kyoto',
    author_id: blogProfile.id,
    category_id: 3,
    title: '京都的胶片色：一次漫游记录',
    slug: 'film-colors-kyoto',
    cover_image: null,
    excerpt: '背着胶片机在京都闲逛三日，把街角的色彩、光影与人情味都收进镜头里。',
    content: `胶片相机的魅力在于"等待"。这次京都之行，我带了 Kodak Portra 400，在冬末的阳光里漫步祗园、小路和鸭川。第一卷主要记录街角的小店，店主会在门口挂上一束当季的花。第二卷拍的是清晨的鸭川，薄雾和晨练的人们给了画面层次。

旅行回来后冲洗底片，才真正感受到时间沉淀后的色彩。它提醒我：慢下来，留白，再按下一次快门。`,
    status: 'published',
    published_at: '2024-12-12T18:05:00+08:00',
    created_at: '2024-12-10T21:00:00+08:00',
    updated_at: '2024-12-12T18:05:00+08:00',
  },
]

const blogPosts: Post[] = rawPosts
  .map((post) => ({
    ...post,
    profiles: blogProfile,
    categories: blogCategories.find((category) => category.id === post.category_id),
  }))
  .sort((a, b) => {
    const aDate = new Date(a.published_at ?? a.created_at).getTime()
    const bDate = new Date(b.published_at ?? b.created_at).getTime()
    return bDate - aDate
  })

const getPostBySlug = (slug: string) => blogPosts.find((post) => post.slug === slug) ?? null

export { blogProfile, blogCategories, blogPosts, getPostBySlug }

