import { createApp } from 'vue'
import App from './App.vue'
import router from './router'
import { createPinia } from 'pinia' // ✅ Import Pinia
import './assets/global.css'
import './styles/course-hub.css'
import './styles/notes-workspace.css'

const savedTheme = localStorage.getItem('theme')
const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches
const theme = savedTheme === 'dark' || (!savedTheme && prefersDark) ? 'dark' : 'light'
document.documentElement.dataset.theme = theme
document.body.classList.toggle('dark-mode', theme === 'dark')

const app = createApp(App)

const pinia = createPinia() // ✅ Create Pinia instance
app.use(pinia) // ✅ Register Pinia
app.use(router)
app.mount('#app')
