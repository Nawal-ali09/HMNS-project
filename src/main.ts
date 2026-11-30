import { createApp } from 'vue'
import App from './App.vue'
import router from './router'
import { createPinia } from 'pinia' // ✅ Import Pinia
import './assets/global.css'
import './styles/course-hub.css'
import './styles/notes-workspace.css'

const app = createApp(App)

const pinia = createPinia() // ✅ Create Pinia instance
app.use(pinia) // ✅ Register Pinia
app.use(router)
app.mount('#app')
