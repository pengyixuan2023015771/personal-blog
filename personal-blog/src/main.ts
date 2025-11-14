import { createApp } from 'vue'
import App from './App.vue'
import router from './router'
import './assets/main.css'
import { initAuth } from './stores/auth'

async function bootstrap() {
  try {
    await initAuth()
  } catch (error) {
    console.error('Auth init failed', error)
  }

  const app = createApp(App)
  app.use(router)
  app.mount('#app')
}

bootstrap()
