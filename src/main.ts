import { createApp } from 'vue'
import { createConvexVue } from '@convex-vue/core'
import './style.css'
import App from './App.vue'
import router from './router'

const convexUrl = import.meta.env.VITE_CONVEX_URL as string

const app = createApp(App)

app.use(router)
app.use(
  createConvexVue({
    convexUrl,
  })
)

app.mount('#app')
