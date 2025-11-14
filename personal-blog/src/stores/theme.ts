import { ref, watch } from 'vue'

export type Theme = 'light' | 'dark'
export type FontSize = 'small' | 'medium' | 'large'

const theme = ref<Theme>((localStorage.getItem('theme') as Theme) || 'light')
const fontSize = ref<FontSize>((localStorage.getItem('fontSize') as FontSize) || 'medium')

export function useTheme() {
  const setTheme = (newTheme: Theme) => {
    theme.value = newTheme
    localStorage.setItem('theme', newTheme)
    applyTheme(newTheme)
  }

  const toggleTheme = () => {
    setTheme(theme.value === 'light' ? 'dark' : 'light')
  }

  const setFontSize = (size: FontSize) => {
    fontSize.value = size
    localStorage.setItem('fontSize', size)
    applyFontSize(size)
  }

  const applyTheme = (t: Theme) => {
    const root = document.documentElement
    if (t === 'dark') {
      root.classList.add('dark-mode')
    } else {
      root.classList.remove('dark-mode')
    }
  }

  const applyFontSize = (size: FontSize) => {
    const root = document.documentElement
    root.setAttribute('data-font-size', size)
  }

  // 初始化应用主题和字体大小
  applyTheme(theme.value)
  applyFontSize(fontSize.value)

  return {
    theme,
    fontSize,
    setTheme,
    toggleTheme,
    setFontSize,
  }
}

