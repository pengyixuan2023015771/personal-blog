<template>
  <div class="markdown-editor">
    <div class="editor-toolbar">
      <button type="button" class="toolbar-btn" @click="insertMarkdown('**', '**')" title="粗体">
        <strong>B</strong>
      </button>
      <button type="button" class="toolbar-btn" @click="insertMarkdown('*', '*')" title="斜体">
        <em>I</em>
      </button>
      <button type="button" class="toolbar-btn" @click="insertMarkdown('[', '](url)')" title="链接">
        🔗
      </button>
      <button type="button" class="toolbar-btn" @click="insertMarkdown('![', '](url)')" title="图片">
        🖼️
      </button>
      <button type="button" class="toolbar-btn" @click="insertMarkdown('```\n', '\n```')" title="代码块">
        &lt;/&gt;
      </button>
      <button type="button" class="toolbar-btn" @click="insertMarkdown('- ', '')" title="列表">
        • 列表
      </button>
      <button type="button" class="toolbar-btn" @click="insertMarkdown('> ', '')" title="引用">
        " 引用
      </button>
      <div class="toolbar-divider"></div>
      <button type="button" class="toolbar-btn" @click="togglePreview" title="预览">
        {{ showPreview ? '编辑' : '预览' }}
      </button>
    </div>
    <div class="editor-content">
      <textarea
        v-if="!showPreview"
        ref="textareaRef"
        v-model="localValue"
        class="editor-textarea"
        :placeholder="placeholder"
        @input="handleInput"
      ></textarea>
      <div v-else class="editor-preview" v-html="renderedMarkdown"></div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue'

const props = defineProps<{
  modelValue: string
  placeholder?: string
}>()

const emit = defineEmits<{
  'update:modelValue': [value: string]
}>()

const textareaRef = ref<HTMLTextAreaElement | null>(null)
const showPreview = ref(false)
const localValue = ref(props.modelValue)

watch(
  () => props.modelValue,
  (newValue) => {
    localValue.value = newValue
  }
)

const handleInput = () => {
  emit('update:modelValue', localValue.value)
}

const insertMarkdown = (before: string, after: string) => {
  if (!textareaRef.value) return

  const textarea = textareaRef.value
  const start = textarea.selectionStart
  const end = textarea.selectionEnd
  const selectedText = localValue.value.substring(start, end)
  const beforeText = localValue.value.substring(0, start)
  const afterText = localValue.value.substring(end)

  const newText = beforeText + before + selectedText + after + afterText
  localValue.value = newText
  emit('update:modelValue', newText)

  nextTick(() => {
    const newCursorPos = start + before.length + selectedText.length + after.length
    textarea.setSelectionRange(newCursorPos, newCursorPos)
    textarea.focus()
  })
}

const togglePreview = () => {
  showPreview.value = !showPreview.value
}

// 简单的 Markdown 渲染（可以后续替换为更强大的库）
const renderedMarkdown = computed(() => {
  if (!localValue.value) return ''
  let html = localValue.value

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

  return html
})
</script>

<style scoped>
.markdown-editor {
  display: grid;
  gap: 0.5rem;
  border: 1px solid var(--color-border);
  border-radius: 0.5rem;
  overflow: hidden;
  background-color: var(--color-background);
}

.editor-toolbar {
  display: flex;
  gap: 0.25rem;
  padding: 0.5rem;
  background-color: var(--color-surface);
  border-bottom: 1px solid var(--color-border);
  flex-wrap: wrap;
}

.toolbar-btn {
  padding: 0.4rem 0.6rem;
  border: 1px solid var(--color-border);
  border-radius: 0.25rem;
  background-color: var(--color-background);
  color: var(--color-text);
  font-size: 0.875rem;
  cursor: pointer;
  transition: all 0.2s ease;
}

.toolbar-btn:hover {
  background-color: var(--color-primary-soft);
  border-color: var(--color-primary);
}

.toolbar-divider {
  width: 1px;
  background-color: var(--color-border);
  margin: 0 0.25rem;
}

.editor-content {
  min-height: 300px;
}

.editor-textarea {
  width: 100%;
  min-height: 300px;
  padding: 1rem;
  border: none;
  background-color: var(--color-background);
  color: var(--color-text);
  font-family: 'Monaco', 'Menlo', 'Ubuntu Mono', monospace;
  font-size: 0.9rem;
  line-height: 1.6;
  resize: vertical;
  outline: none;
}

.editor-preview {
  padding: 1rem;
  min-height: 300px;
  background-color: var(--color-background);
  color: var(--color-text);
  line-height: 1.8;
}

.editor-preview :deep(p) {
  margin: 0 0 1rem;
}

.editor-preview :deep(pre) {
  background-color: var(--color-surface);
  padding: 1rem;
  border-radius: 0.5rem;
  overflow-x: auto;
  margin: 1rem 0;
}

.editor-preview :deep(code) {
  background-color: var(--color-surface);
  padding: 0.2rem 0.4rem;
  border-radius: 0.25rem;
  font-family: 'Monaco', 'Menlo', 'Ubuntu Mono', monospace;
  font-size: 0.85em;
}

.editor-preview :deep(pre code) {
  background-color: transparent;
  padding: 0;
}

.editor-preview :deep(blockquote) {
  border-left: 4px solid var(--color-primary);
  padding-left: 1rem;
  margin: 1rem 0;
  color: var(--color-text-muted);
  font-style: italic;
}

.editor-preview :deep(ul) {
  margin: 1rem 0;
  padding-left: 2rem;
}

.editor-preview :deep(li) {
  margin: 0.5rem 0;
}

.editor-preview :deep(img) {
  max-width: 100%;
  height: auto;
  border-radius: 0.5rem;
  margin: 1rem 0;
}

.editor-preview :deep(a) {
  color: var(--color-primary);
  text-decoration: none;
}

.editor-preview :deep(a:hover) {
  text-decoration: underline;
}
</style>

