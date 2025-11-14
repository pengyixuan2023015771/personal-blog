<template>
  <nav v-if="headings.length" class="toc">
    <h3 class="toc__title">目录</h3>
    <ul class="toc__list">
      <li
        v-for="heading in headings"
        :key="heading.id"
        class="toc__item"
        :class="{ 'toc__item--active': activeId === heading.id }"
        :style="{ paddingLeft: `${(heading.level - 1) * 1.5}rem` }"
      >
        <a :href="`#${heading.id}`" @click.prevent="scrollToHeading(heading.id)">
          {{ heading.text }}
        </a>
      </li>
    </ul>
  </nav>
</template>

<script setup lang="ts">
import { onMounted, onUnmounted, ref, watch } from 'vue'

interface Heading {
  id: string
  text: string
  level: number
}

const props = defineProps<{
  content?: string
}>()

const headings = ref<Heading[]>([])
const activeId = ref<string>('')

const extractHeadings = (html: string) => {
  // 从实际 DOM 中提取标题（因为内容已经渲染）
  const tempDiv = document.createElement('div')
  tempDiv.innerHTML = html
  const headingElements = tempDiv.querySelectorAll('h1, h2, h3, h4, h5, h6')
  const extracted: Heading[] = []

  headingElements.forEach((el, index) => {
    const level = parseInt(el.tagName.charAt(1))
    const text = el.textContent || ''
    const id = el.id || `heading-${index}`

    // 如果没有 id，生成一个基于文本的 id
    if (!el.id) {
      const slug = text
        .toLowerCase()
        .replace(/[^\w\s-]/g, '')
        .replace(/\s+/g, '-')
        .trim()
      el.id = slug || `heading-${index}`
    }

    extracted.push({ id: el.id, text, level })
  })

  // 更新实际 DOM 中的标题 ID
  const actualHeadings = document.querySelectorAll('.post__content h1, .post__content h2, .post__content h3, .post__content h4, .post__content h5, .post__content h6')
  actualHeadings.forEach((el, index) => {
    if (extracted[index]) {
      el.id = extracted[index].id
    }
  })

  return extracted
}

const updateActiveHeading = () => {
  const headingElements = document.querySelectorAll('h1[id], h2[id], h3[id], h4[id], h5[id], h6[id]')
  const scrollPosition = window.scrollY + 100

  for (let i = headingElements.length - 1; i >= 0; i--) {
    const heading = headingElements[i] as HTMLElement
    if (heading.offsetTop <= scrollPosition) {
      activeId.value = heading.id
      break
    }
  }
}

const scrollToHeading = (id: string) => {
  const element = document.getElementById(id)
  if (element) {
    const offset = 80
    const elementPosition = element.getBoundingClientRect().top
    const offsetPosition = elementPosition + window.pageYOffset - offset

    window.scrollTo({
      top: offsetPosition,
      behavior: 'smooth',
    })
  }
}

watch(
  () => props.content,
  (newContent) => {
    if (newContent) {
      // 延迟提取，等待 DOM 更新
      setTimeout(() => {
        headings.value = extractHeadings(newContent)
      }, 100)
    }
  },
  { immediate: true }
)

onMounted(() => {
  window.addEventListener('scroll', updateActiveHeading)
  // 延迟提取，等待 DOM 渲染
  setTimeout(() => {
    if (props.content) {
      headings.value = extractHeadings(props.content)
    }
    updateActiveHeading()
  }, 200)
})

onUnmounted(() => {
  window.removeEventListener('scroll', updateActiveHeading)
})
</script>

<style scoped>
.toc {
  position: sticky;
  top: 100px;
  max-height: calc(100vh - 120px);
  overflow-y: auto;
  padding: 1.5rem;
  background-color: var(--color-surface);
  border-radius: 0.75rem;
  box-shadow: var(--shadow-sm);
}

.toc__title {
  margin: 0 0 1rem;
  font-size: 1.1rem;
  font-weight: 600;
  color: var(--color-text);
}

.toc__list {
  list-style: none;
  padding: 0;
  margin: 0;
}

.toc__item {
  margin: 0.5rem 0;
}

.toc__item a {
  display: block;
  padding: 0.5rem 0.75rem;
  color: var(--color-text-muted);
  text-decoration: none;
  border-radius: 0.5rem;
  transition: all 0.2s ease;
  font-size: 0.9rem;
  line-height: 1.5;
}

.toc__item a:hover {
  background-color: var(--color-primary-soft);
  color: var(--color-primary);
}

.toc__item--active a {
  background-color: var(--color-primary-soft);
  color: var(--color-primary);
  font-weight: 600;
}

@media (max-width: 1024px) {
  .toc {
    position: relative;
    top: 0;
    max-height: none;
    margin-bottom: 2rem;
  }
}
</style>

