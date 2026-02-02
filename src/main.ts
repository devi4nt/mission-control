import { createApp } from 'vue'
import { convexVue } from 'convex-vue'
import './style.css'
import App from './App.vue'
import router from './router'

const convexUrl = import.meta.env.VITE_CONVEX_URL as string

const app = createApp(App)

app.use(router)
app.use(convexVue, {
  url: convexUrl,
})

app.mount('#app')
