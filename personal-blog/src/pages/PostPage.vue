<template>
  <section>
    <button class="back" type="button" @click="goBack">← 返回</button>

    <div v-if="loading" class="state">正在加载文章...</div>
    <div v-else-if="errorMessage" class="state state--error">{{ errorMessage }}</div>
    <article v-else-if="post" class="post">
      <header class="post__header">
        <h1>{{ post.title }}</h1>
                <p class="post__meta">
                  <span v-if="post.published_at">发布于 {{ formatDate(post.published_at) }}</span>
                  <span v-else-if="post.status === 'draft'">草稿</span>
                  <span v-else-if="post.status === 'private'">私密</span>
                  <span v-if="post.profiles">• 作者：{{ authorName }}</span>
                  <span v-if="post.categories?.name">• 分类：{{ post.categories.name }}</span>
                  <span v-if="post.view_count !== undefined">• 👁️ {{ post.view_count }} 次访问</span>
                </p>
      </header>

      <figure v-if="post.cover_image" class="post__cover">
        <img :src="post.cover_image" :alt="post.title" />
      </figure>

      <div class="post__wrapper">
        <div class="post__content" v-html="renderedContent"></div>
        <TableOfContents v-if="renderedContent" :content="renderedContent" />
      </div>
    </article>

    <section v-if="post" class="post__share">
      <ShareButtons
        :url="shareUrl"
        :title="post.title"
        :description="post.excerpt || post.title"
      />
    </section>

    <section v-if="post" class="post__subscribe">
      <SubscribeForm />
    </section>

            <section v-if="post" class="comments">
      <h2>评论</h2>
      <CommentForm :loading="submitting" @submit="handleCommentSubmit" />
      <div v-if="commentsLoading" class="state">正在加载评论...</div>
      <CommentList
        v-else-if="comments.length"
        :comments="comments"
        :post-author-id="post.author_id"
        @deleted="handleCommentDeleted"
        @reply="handleCommentReply"
        @refresh="handleCommentRefresh"
      />
      <p v-else class="state">还没有评论，快来抢沙发吧！</p>
    </section>
  </section>
</template>

<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { supabase } from '@/lib/supabaseClient'
import { useAuthStore } from '@/stores/auth'
import CommentForm from '@/components/CommentForm.vue'
import CommentList from '@/components/CommentList.vue'
import TableOfContents from '@/components/TableOfContents.vue'
import ShareButtons from '@/components/ShareButtons.vue'
import SubscribeForm from '@/components/SubscribeForm.vue'
import { useRoute } from 'vue-router'
import { notifyNewComment } from '@/composables/useEmailNotification'
import type { Comment, Post } from '@/types'

const props = defineProps<{ slug: string }>()

const { currentUser, profile } = useAuthStore()

const post = ref<Post | null>(null)
const comments = ref<Comment[]>([])
const loading = ref(true)
const commentsLoading = ref(true)
const submitting = ref(false)
const errorMessage = ref<string | null>(null)

const router = useRouter()
const route = useRoute()

const fetchPost = async (slug: string) => {
  loading.value = true
  errorMessage.value = null

  try {
    let query = supabase
      .from('posts')
      .select(
        `*,
        profiles ( id, username, full_name, avatar_url ),
        categories ( id, name )`
      )
      .eq('slug', slug)

    const { data, error } = await query.maybeSingle()

    if (error) {
      console.error('Failed to fetch post:', error)
      errorMessage.value = error.message || '加载文章失败，请稍后重试'
      post.value = null
    } else {
      // 检查私密文章权限
      if (data && data.status === 'private') {
        if (!currentUser.value || data.author_id !== currentUser.value.id) {
          errorMessage.value = '这是一篇私密文章，只有作者可以查看。'
          post.value = null
          loading.value = false
          return
        }
      }

      post.value = data
      if (!data) {
        errorMessage.value = '未找到文章，可能已被删除。'
      }
    }
  } catch (err: any) {
    console.error('Unexpected error:', err)
    errorMessage.value = err?.message || '网络错误，请检查网络连接'
    post.value = null
  } finally {
    loading.value = false
  }
}

const fetchComments = async (postId: string) => {
  commentsLoading.value = true

  const { data, error } = await supabase
    .from('comments')
    .select('*')
    .eq('post_id', postId)
    .order('created_at', { ascending: true }) // 改为升序，便于组织树形结构

  if (error) {
    console.error(error)
    comments.value = []
  } else {
    comments.value = data ?? []
  }

  commentsLoading.value = false
}

const loadPage = async (slug: string) => {
  await fetchPost(slug)
  if (post.value) {
    await fetchComments(post.value.id)
    // 加载访问量统计
    await loadViewCount(post.value.id)
    // 记录访问量（异步，不阻塞页面）
    recordView(post.value.id)
  }
}

const loadViewCount = async (postId: string) => {
  try {
    const { count } = await supabase
      .from('post_views')
      .select('*', { count: 'exact', head: true })
      .eq('post_id', postId)

    if (post.value) {
      post.value.view_count = count ?? 0
    }
  } catch (err) {
    console.error('Failed to load view count:', err)
  }
}

const recordView = async (postId: string) => {
  try {
    const userId = currentUser.value?.id || null
    // 记录访问（唯一约束会处理重复，我们忽略错误）
    const { error } = await supabase.from('post_views').insert({
      post_id: postId,
      user_id: userId,
      viewed_at: new Date().toISOString(),
    })

    // 如果插入成功（没有错误），更新访问量统计
    if (!error && post.value) {
      // 重新加载访问量以确保准确性
      await loadViewCount(postId)
    }
  } catch (err) {
    // 静默失败，不影响页面加载（可能是唯一约束冲突）
    // console.error('Failed to record view:', err)
  }
}

onMounted(() => {
  loadPage(props.slug)
})

watch(
  () => props.slug,
  (slug) => {
    if (slug) {
      loadPage(slug)
    }
  }
)

const handleCommentSubmit = async (payload: { content: string; parentId?: number }) => {
  if (!post.value) return

  if (!currentUser.value || !profile.value) {
    alert('请先登录后再发表评论')
    return
  }

  submitting.value = true

  // 使用登录用户的信息
  const authorName = profile.value.full_name?.trim() || profile.value.username
  const authorEmail = currentUser.value.email || null

  const { data: newComment, error } = await supabase
    .from('comments')
    .insert({
      post_id: post.value.id,
      user_id: currentUser.value.id,
      parent_id: payload.parentId || null,
      author_name: authorName,
      author_email: authorEmail,
      content: payload.content,
    })
    .select()
    .single()

  if (error) {
    alert(`提交失败：${error.message}`)
  } else {
    await fetchComments(post.value.id)
    // 发送邮件通知（如果是回复别人的评论，通知被回复者；如果是新评论，通知文章作者）
    if (post.value && post.value.author_id && newComment) {
      await notifyNewComment(newComment.id, post.value.id, post.value.author_id)
    }
  }

  submitting.value = false
}

const handleCommentReply = async (payload: { content: string; parentId?: number }) => {
  await handleCommentSubmit(payload)
}

const handleCommentDeleted = (commentId: number) => {
  // 重新加载评论列表（因为可能有子评论）
  if (post.value) {
    fetchComments(post.value.id)
  }
}

const handleCommentRefresh = () => {
  if (post.value) {
    fetchComments(post.value.id)
  }
}

const goBack = () => {
  if (window.history.state?.back) {
    router.back()
  } else {
    router.replace({ name: 'home' })
  }
}

const formatDate = (value: string) =>
  new Intl.DateTimeFormat('zh-CN', {
    dateStyle: 'medium',
  }).format(new Date(value))

// 简单的 Markdown 渲染
const renderedContent = computed(() => {
  if (!post.value?.content) return ''
  let html = post.value.content

  // 代码块
  html = html.replace(/```([\s\S]*?)```/g, '<pre><code>$1</code></pre>')

  // 行内代码
  html = html.replace(/`([^`]+)`/g, '<code>$1</code>')

  // 粗体
  html = html.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')

  // 斜体
  html = html.replace(/\*([^*]+)\*/g, '<em>$1</em>')

  // 链接
  html = html.replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2" target="_blank">$1</a>')

  // 图片
  html = html.replace(/!\[([^\]]*)\]\(([^)]+)\)/g, '<img src="$2" alt="$1" />')

  // 引用
  html = html.replace(/^&gt; (.+)$/gm, '<blockquote>$1</blockquote>')

  // 列表
  html = html.replace(/^- (.+)$/gm, '<li>$1</li>')
  html = html.replace(/(<li>.*<\/li>)/s, '<ul>$1</ul>')

  // 段落
  html = html.split('\n\n').map((p) => {
    if (!p.trim()) return ''
    if (p.startsWith('<')) return p
    return `<p>${p}</p>`
  }).join('')

  // 为标题添加 ID（用于目录导航）
  html = html.replace(/<h([1-6])>(.*?)<\/h[1-6]>/gi, (match, level, text) => {
    const cleanText = text.replace(/<[^>]*>/g, '')
    const slug = cleanText
      .toLowerCase()
      .replace(/[^\w\s-]/g, '')
      .replace(/\s+/g, '-')
      .trim()
    const id = slug || `heading-${Date.now()}-${Math.random()}`
    return `<h${level} id="${id}">${text}</h${level}>`
  })

  return html
})

const authorName = computed(() => {
  const fullName = post.value?.profiles?.full_name?.trim()
  if (fullName) return fullName
  return post.value?.profiles?.username || '作者'
})

const shareUrl = computed(() => {
  if (typeof window !== 'undefined' && post.value) {
    return `${window.location.origin}${route.fullPath}`
  }
  return ''
})
</script>

<style scoped>
.back {
  margin-bottom: 1.5rem;
  border: none;
  background: none;
  color: var(--color-primary);
  font-weight: 600;
  cursor: pointer;
}

.state {
  margin: 1.5rem 0;
  padding: 1.25rem;
  border-radius: 1rem;
  background-color: var(--color-surface);
  text-align: center;
}

.state--error {
  color: var(--color-error);
}

.post__header h1 {
  margin-bottom: 0.5rem;
  font-size: 2.25rem;
}

.post__meta {
  margin: 0;
  color: var(--color-text-muted);
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem;
}

.post__cover {
  margin: 2rem 0;
  border-radius: 1rem;
  overflow: hidden;
}

.post__cover img {
  width: 100%;
  object-fit: cover;
}

.post__wrapper {
  display: grid;
  grid-template-columns: 1fr 300px;
  gap: 2rem;
  margin-top: 2rem;
}

.post__content {
  line-height: 1.8;
  min-width: 0;
}

.post__share {
  margin: 2rem 0;
}

.post__subscribe {
  margin: 2rem 0;
}

@media (max-width: 1024px) {
  .post__wrapper {
    grid-template-columns: 1fr;
  }
}

.post__content :deep(p) {
  margin: 0 0 1.5rem;
}

.post__content :deep(pre) {
  background-color: var(--color-surface);
  padding: 1rem;
  border-radius: 0.5rem;
  overflow-x: auto;
  margin: 1.5rem 0;
}

.post__content :deep(code) {
  background-color: var(--color-surface);
  padding: 0.2rem 0.4rem;
  border-radius: 0.25rem;
  font-family: 'Monaco', 'Menlo', 'Ubuntu Mono', monospace;
  font-size: 0.9em;
}

.post__content :deep(pre code) {
  background-color: transparent;
  padding: 0;
}

.post__content :deep(blockquote) {
  border-left: 4px solid var(--color-primary);
  padding-left: 1rem;
  margin: 1.5rem 0;
  color: var(--color-text-muted);
  font-style: italic;
}

.post__content :deep(ul) {
  margin: 1.5rem 0;
  padding-left: 2rem;
}

.post__content :deep(li) {
  margin: 0.5rem 0;
}

.post__content :deep(img) {
  max-width: 100%;
  height: auto;
  border-radius: 0.5rem;
  margin: 1.5rem 0;
}

.post__content :deep(a) {
  color: var(--color-primary);
  text-decoration: none;
}

.post__content :deep(a:hover) {
  text-decoration: underline;
}

.comments {
  margin-top: 3rem;
}

.comments h2 {
  margin-bottom: 1rem;
}
</style>
