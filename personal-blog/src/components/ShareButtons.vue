<template>
  <div class="share-buttons">
    <button
      v-for="platform in platforms"
      :key="platform.name"
      class="share-btn"
      :class="`share-btn--${platform.name}`"
      type="button"
      :title="`分享到${platform.label}`"
      @click="share(platform)"
    >
      <span class="share-btn__icon">{{ platform.icon }}</span>
      <span class="share-btn__label">{{ platform.label }}</span>
    </button>
    <button class="share-btn share-btn--copy" type="button" title="复制链接" @click="copyLink">
      <span class="share-btn__icon">🔗</span>
      <span class="share-btn__label">复制链接</span>
    </button>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'

const props = defineProps<{
  url: string
  title: string
  description?: string
}>()

const platforms = [
  { name: 'weibo', label: '微博', icon: '📱' },
  { name: 'qq', label: 'QQ', icon: '💙' },
  { name: 'twitter', label: 'Twitter', icon: '🐦' },
  { name: 'facebook', label: 'Facebook', icon: '👥' },
]

const share = (platform: { name: string; label: string }) => {
  const encodedUrl = encodeURIComponent(props.url)
  const encodedTitle = encodeURIComponent(props.title)
  const encodedDesc = encodeURIComponent(props.description || props.title)

  let shareUrl = ''

  switch (platform.name) {
    case 'weibo':
      shareUrl = `https://service.weibo.com/share/share.php?url=${encodedUrl}&title=${encodedTitle}`
      break
    case 'qq':
      shareUrl = `https://connect.qq.com/widget/shareqq/index.html?url=${encodedUrl}&title=${encodedTitle}&summary=${encodedDesc}`
      break
    case 'twitter':
      shareUrl = `https://twitter.com/intent/tweet?url=${encodedUrl}&text=${encodedTitle}`
      break
    case 'facebook':
      shareUrl = `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`
      break
  }

  if (shareUrl) {
    window.open(shareUrl, '_blank', 'width=600,height=400')
  }
}

const copyLink = async () => {
  try {
    await navigator.clipboard.writeText(props.url)
    alert('链接已复制到剪贴板')
  } catch (err) {
    // 降级方案
    const textarea = document.createElement('textarea')
    textarea.value = props.url
    document.body.appendChild(textarea)
    textarea.select()
    document.execCommand('copy')
    document.body.removeChild(textarea)
    alert('链接已复制到剪贴板')
  }
}
</script>

<style scoped>
.share-buttons {
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem;
  padding: 1rem;
  background-color: var(--color-surface);
  border-radius: 0.75rem;
  box-shadow: var(--shadow-sm);
}

.share-btn {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.6rem 1rem;
  border: 1px solid var(--color-border);
  border-radius: 0.5rem;
  background-color: var(--color-background);
  color: var(--color-text);
  font-size: 0.875rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
}

.share-btn:hover {
  background-color: var(--color-primary-soft);
  border-color: var(--color-primary);
  transform: translateY(-1px);
}

.share-btn__icon {
  font-size: 1.1rem;
}

.share-btn__label {
  white-space: nowrap;
}

@media (max-width: 640px) {
  .share-btn__label {
    display: none;
  }

  .share-btn {
    padding: 0.6rem;
    border-radius: 50%;
  }
}
</style>

