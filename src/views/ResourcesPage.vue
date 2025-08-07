<!-- src/views/ResourcesPage.vue -->
<template>
  <div class="dashboard" :class="{ 'sidebar-open': isSidebarOpen }">
    <!-- ─── Sidebar ─────────────────────────────────────────── -->
    <aside class="sidebar" :class="{ open: isSidebarOpen }">
      <nav class="nav">
        <ul>
          <li>
            <router-link to="/dashboard" class="nav-btn dashboard-link" exact-active-class="active">
              <img src="/dashboard.png" alt="" class="icon" />
              <span>Dashboard</span>
            </router-link>
          </li>
          <li>
            <router-link
              to="/assignments"
              class="nav-btn assignments-link"
              exact-active-class="active"
            >
              <img src="/ClipboardText.png" alt="" class="icon2" />
              <span>Assignments</span>
            </router-link>
          </li>
          <li>
            <router-link to="/schedule" class="nav-btn schedule-link" exact-active-class="active">
              <img src="/Calendar.png" alt="" class="icon3" />
              <span>Schedule</span>
            </router-link>
          </li>
          <li>
            <router-link to="/resources" class="nav-btn resources-link" exact-active-class="active">
              <img src="/Resources.png" alt="" class="icon5" />
              <span>Resources</span>
            </router-link>
          </li>
          <li>
            <router-link to="/notes" class="nav-btn notes-link" exact-active-class="active">
              <img src="/Notes.png" alt="" class="icon6" />
              <span>Notes</span>
            </router-link>
          </li>
          <li>
            <router-link to="/courses" class="nav-btn courses-link" exact-active-class="active">
              <img src="/Courses.png" alt="" class="icon7" />
              <span>Courses</span>
            </router-link>
          </li>
          <li>
            <router-link to="/settings" class="nav-btn settings-link" exact-active-class="active">
              <img src="/Settings.png" alt="" class="icon8" />
              <span>Settings</span>
            </router-link>
          </li>
        </ul>
      </nav>
      <button class="logout-btn sidebar-logout" @click="confirmLogout">Log Out</button>
    </aside>

    <!-- ─── Top Bar ─────────────────────────────────────────── -->
    <header class="top-bar">
      <button class="sidebar-toggle" @click="toggleSidebar" aria-label="Toggle sidebar">
        <span class="bar bar1"></span>
        <span class="bar bar2"></span>
        <span class="bar bar3"></span>
      </button>

      <img src="/Admin Logo.png" alt="Logo" class="brand-logo" />

      <div class="user-display">
        <transition name="fade" mode="out-in">
          <span class="greeting-text" :key="greeting">{{ greeting }}</span>
        </transition>
      </div>
    </header>

    <!-- ─── Main Content ────────────────────────────────────── -->
    <main class="content">
      <div class="resources-header">
        <div class="text-block">
          <h1>Resources</h1>
          <p class="resources-tagline">Tools, guides, and power-ups.</p>
        </div>

        <div class="upload-box">
          <label class="upload-label">
            Choose PDF
            <input type="file" accept="application/pdf" @change="handleFileUpload" hidden />
          </label>
        </div>
      </div>

      <div class="pdf-grid" v-if="pdfFiles.length">
        <div class="pdf-card" v-for="(file, index) in pdfFiles" :key="index">
          <div class="pdf-info">
            <p class="pdf-name">📄 {{ file.name }}</p>
          </div>
          <div class="pdf-actions">
            <a :href="file.url" target="_blank" class="action-btn">View</a>
            <a :href="file.url" :download="file.name" class="action-btn">Download</a>
            <button class="action-btn delete-btn" @click="deleteFile(index)">Delete</button>
          </div>
        </div>
      </div>
    </main>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, watch } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()
const isSidebarOpen = ref(localStorage.getItem('isSidebarOpen') === 'true')

watch(isSidebarOpen, (newVal) => {
  localStorage.setItem('isSidebarOpen', newVal.toString())
})

function toggleSidebar() {
  isSidebarOpen.value = !isSidebarOpen.value
}

function confirmLogout() {
  if (confirm('Are you sure you want to log out?')) {
    router.push('/login')
  }
}

interface PDFFile {
  id?: number
  name: string
  url: string
}

const pdfFiles = ref<PDFFile[]>([])
const FSM_URL = 'http://localhost:3000/resources'

// ─── FSM Request Helper ───────────────────────────────
async function sendFSMRequest(transition: string, data: any = {}) {
  const res = await fetch(FSM_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ transition, data }),
  })
  return await res.json()
}

// ─── 🚀 Fetch existing PDFs on mount ───────────────────
onMounted(fetchPdfFiles)

async function fetchPdfFiles() {
  try {
    const res = await sendFSMRequest('FETCH_RESOURCES')
    pdfFiles.value = res.resources || []
  } catch (error) {
    console.error('❌ FSM error fetching PDFs:', error)
  }
}

// ─── 📤 Upload and send PDF via FSM ─────────────────────
async function handleFileUpload(event: Event) {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]

  if (file && file.type === 'application/pdf') {
    const reader = new FileReader()
    reader.onload = async () => {
      const base64Data = reader.result as string
      const name = file.name

      try {
        await sendFSMRequest('ADD_RESOURCE', {
          name,
          data: base64Data,
        })

        await fetchPdfFiles()
      } catch (error) {
        console.error('❌ FSM error uploading PDF:', error)
        alert('Failed to upload PDF.')
      }
    }

    reader.readAsDataURL(file)
  } else {
    alert('Only PDF files are allowed.')
  }
}

// ─── 🗑 Delete PDF via FSM ────────────────────────────────
async function deleteFile(index: number) {
  const file = pdfFiles.value[index]
  if (!file.id) return

  try {
    await sendFSMRequest('DELETE_RESOURCE', { id: file.id })
    await fetchPdfFiles()
  } catch (error) {
    console.error('❌ FSM error deleting PDF:', error)
    alert('Failed to delete file.')
  }
}

//USER DISPLAY
const greetings = [
  'Hi there!',
  'Hola!',
  'Bonjour!',
  'Hallo!',
  'Ciao!',
  'Olá!',
  'नमस्ते!',
  '你好!',
  'Salam!',
]

const greeting = ref(greetings[0])
let index = 0

onMounted(() => {
  setInterval(() => {
    index = (index + 1) % greetings.length
    greeting.value = greetings[index]
  }, 2000) // change greeting every 2 seconds
})
</script>

<style scoped>
.pdf-actions {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 0.5rem;
  margin-top: auto;
}

.action-btn {
  font-family: 'Poppins', sans-serif;
  padding: 0.4rem 0.5rem;
  font-size: 0.8rem;
  background: linear-gradient(45deg, #003092, #176bb4, #f69513);
  color: white;
  text-align: center;
  text-decoration: none;
  border: none;
  border-radius: 6px;
  font-weight: 600;
  background-size: 300% 300%;
  animation: gradientMove 8s ease-in-out infinite;
  cursor: pointer;
  transition: background 0.3s ease;
}

.action-btn:hover {
  background: #003092;
}

.delete-btn {
  background: linear-gradient(45deg, #d9534f, #c9302c, #a94442);
  background-size: 300% 300%;
  animation: gradientMove 8s ease-in-out infinite;
}

.delete-btn:hover {
  background: #a94442;
}

.pdf-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
  gap: 1.5rem;
  margin-top: 2rem;
  width: 100%;
}

.pdf-card {
  background: #ffffff;
  border-radius: 12px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
  padding: 1rem;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  transition: transform 0.2s ease;
}

.pdf-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.2);
}

.pdf-name {
  font-weight: 600;
  font-size: 0.95rem;
  color: #333;
  margin-bottom: 0.5rem;
  word-break: break-word;
}

.download-btn {
  font-family: 'Poppins', sans-serif;
  margin-top: auto;
  padding: 0.5rem 0.75rem;
  font-size: 0.85rem;
  background: linear-gradient(45deg, #003092, #176bb4, #f69513);
  color: white;
  text-align: center;
  text-decoration: none;
  border-radius: 6px;
  font-weight: 600;
  background-size: 300% 300%;
  animation: gradientMove 8s ease-in-out infinite;
}

.download-btn:hover {
  background: #003092;
}

.resources-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  width: 100%;
  flex-wrap: wrap;
  gap: 1rem;
}

.upload-box {
  display: flex;
  align-items: center;
  margin-top: 0.5rem;
}

.upload-label {
  padding: 0.5rem 1rem;
  font-weight: 600;
  border-radius: 6px;
  background: linear-gradient(45deg, #003092, #176bb4, #f69513);
  color: white;
  background-size: 300% 300%;
  animation: gradientMove 8s ease-in-out infinite;
}

.upload-label:hover {
  background: #003092;
}

.pdf-list {
  margin-top: 1.5rem;
  list-style-type: none;
  padding: 0;
}

.pdf-list li {
  margin-bottom: 0.5rem;
}

.pdf-list a {
  color: #176bb4;
  text-decoration: underline;
  font-weight: 500;
}

.nav-btn.active {
  background-color: #176bb4;
  color: white;
}

.nav-btn.active .icon,
.nav-btn.active .icon2,
.nav-btn.active .icon3,
.nav-btn.active .icon4,
.nav-btn.active .icon5,
.nav-btn.active .icon6,
.nav-btn.active .icon7,
.nav-btn.active .icon8 {
  filter: brightness(0) invert(1);
}

.dashboard-link.active {
  background-color: #003092;
  color: #ffffff;
}

.assignments-link.active {
  background-color: #176bb4;
  color: #ffffff;
}

.schedule-link.active {
  background-color: #f69513;
  color: #ffffff;
}

.chats-link:active {
  background-color: #003092;
  color: #ffffff;
}

.resources-link:active {
  background-color: #176bb4;
  color: #ffffff;
}

.notes-link:active {
  background-color: #f69513;
  color: #ffffff;
}

.courses-link:active {
  background-color: #003092;
  color: #ffffff;
}

.settings-link:active {
  background-color: #176bb4;
  color: #ffffff;
}

.user-display {
  font-family: 'Poppins', sans-serif;
  font-weight: 600;
  border-radius: 20px;
  background: linear-gradient(45deg, #003092, #176bb4, #f69513);
  color: white;
  background-size: 300% 300%;
  animation: gradientMove 8s ease-in-out infinite;

  display: flex;
  justify-content: center;
  align-items: center;
  height: 35px; /* Fixed height */
  position: relative;
  min-width: 80px; /* Ensures it doesn't shrink as greetings change */
  overflow: hidden;
}

.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.6s ease;
}
.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

.sidebar-logout {
  margin-top: 10rem; /* pushes logout to the bottom of the column */
  margin-bottom: 2rem; /* adjusts how far from the bottom it sits */
  margin-left: 1rem;
  margin-right: 1rem;
  padding: 0.9rem 1rem;
  font-size: 0.95rem;
  font-weight: 600;
  border: none;
  border-radius: 4px;
  background: linear-gradient(45deg, #003092, #176bb4, #f69513);
  color: #ffffff;
  animation: color 8s ease-in-out infinite;
  background-size: 200% 200%;
  cursor: pointer;
  display: left;
  align-items: center;
  gap: 0.5rem;
}

.sidebar-logout:hover {
  background: #ffffff;
  color: #003092;
}

.dashboard {
  margin-top: 0.5rem;
  display: flex;
  flex-direction: column;
  min-height: 100vh;
  overflow-x: hidden;
}

/* Sidebar */
.sidebar {
  position: fixed;
  top: 0;
  left: 0;
  width: 210px;
  height: 100vh;
  padding: 60px 1rem 0;
  background: #fff;
  color: #fff;
  border-right: 1px solid #808080;
  transform: translateX(-100%);
  transition: transform 0.3s ease;
  z-index: 900;
  display: flex;
  flex-direction: column;
}
.sidebar.open {
  transform: translateX(0);
}
.nav ul {
  list-style: none;
  padding: 0;
  margin: 0;
}
.nav li {
  margin-bottom: 0.5rem;
}
.nav a {
  color: #727272;
  background: #fff;
  text-decoration: none;
  font-weight: 550;
  font-family: 'Poppins', sans-serif;
  padding: 0.5rem 0.2rem;
}

.dashboard-link:hover {
  background: #003092;
  color: #fff;
}
.assignments-link:hover {
  background: #176bb4;
  color: #fff;
}
.schedule-link:hover {
  background: #f69513;
  color: #fff;
}
.chats-link:hover {
  background: #003092;
  color: #fff;
}
.resources-link:hover {
  background: #176bb4;
  color: #fff;
}
.notes-link:hover {
  background: #f69513;
  color: #fff;
}
.courses-link:hover {
  background: #003092;
  color: #fff;
}
.settings-link:hover {
  background: #176bb4;
  color: #fff;
}

/* Top Bar */
.top-bar {
  position: fixed;
  top: 0;
  left: 0;
  width: 98%;
  height: 50px;
  padding: 0 1.1rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
  background: #fff;
  border-bottom: 1px solid #808080;
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.1);
  z-index: 1000;
}

.sidebar-toggle {
  background: transparent;
  border: none;
  cursor: pointer;
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 0.5rem;
}
.bar {
  width: 24px;
  height: 3px;
  border-radius: 2px;
}
.bar1 {
  background: #003092;
}
.bar2 {
  background: #176bb4;
}
.bar3 {
  background: #f69513;
}

.logout-btn {
  margin-top: 12.4rem;
  padding: 0.5rem 1.1rem;
  font-size: 0.95rem;
  font-weight: 600;
  border: none;
  border-radius: 4px;
  background: linear-gradient(45deg, #003092, #176bb4, #f69513);
  color: #fff;
  animation: color 8s ease-in-out infinite;
  background-size: 200% 200%;
  cursor: pointer;
}
@keyframes color {
  0% {
    background-position: 0 50%;
  }
  50% {
    background-position: 100% 50%;
  }
  100% {
    background-position: 0 50%;
  }
}
.logout-btn:hover {
  background: #fff;
  color: #003092;
}

/* Main Content */
.content {
  flex: 1;
  display: flex;
  flex-direction: column; /* stack items downward */
  justify-content: flex-start; /* start at top */
  align-items: flex-start; /* flush left */
  padding: 30px 3rem 0rem; /* keep top padding for the fixed bar */
  text-align: left;
  transition: margin-left 0.3s ease;
}

.resources-tagline {
  margin-top: -1.5rem;
  font-size: 1rem;
  font-weight: 700;
  font-family: 'Poppins', sans-serif;
  letter-spacing: 0.3px;
  background: linear-gradient(45deg, #003092, #176bb4, #f69513);
  background-size: 200% 200%;
  background-clip: text;
  -webkit-background-clip: text;
  color: transparent;
  -webkit-text-fill-color: transparent;
  animation: gradientMove 5s ease-in-out infinite;
}

.sidebar-open .content {
  margin-left: 200px;
}

/* Typography */
span,
.brand {
  font-family: 'Poppins', sans-serif;
}
h1,
h2,
h3 {
  font-family: 'Poppins', sans-serif;
  font-weight: 200;
}
p,
label,
input,
button {
  font-family: 'Roboto', sans-serif;
}

/* Sidebar buttons */
.nav-btn {
  display: flex;
  align-items: center;
  gap: 0.4rem;
  width: 100%;
  padding: 0.55rem 0.5rem;
  border-radius: 4px;
  text-decoration: none;
  transition:
    background 0.25s ease,
    color 0.25s ease;
}

.icon {
  width: 17px;
  height: 17px;
}
.icon2 {
  width: 20px;
  height: 21px;
}
.icon3 {
  width: 20px;
  height: 22px;
}
.icon4 {
  width: 19px;
  height: 16px;
}
.icon5 {
  width: 17px;
  height: 16px;
}
.icon6 {
  width: 20px;
  height: 19px;
}
.icon7 {
  width: 20px;
  height: 19px;
}
.icon8 {
  width: 18px;
  height: 18px;
}

.nav-btn:hover .icon,
.nav-btn:hover .icon2,
.nav-btn:hover .icon3,
.nav-btn:hover .icon4,
.nav-btn:hover .icon5,
.nav-btn:hover .icon6,
.nav-btn:hover .icon7,
.nav-btn:hover .icon8 {
  filter: brightness(0) invert(1);
  transition: filter 0.25s ease;
}

h1 {
  font-size: 2rem;
  font-weight: 700;
  background: linear-gradient(45deg, #003092, #176bb4, #f69513);
  background-size: 200% 200%;
  background-clip: text;
  -webkit-background-clip: text;
  color: transparent;
  -webkit-text-fill-color: transparent;
  animation: gradientMove 5s ease-in-out infinite;
}

@keyframes gradientMove {
  0% {
    background-position: 0% 50%;
  }
  50% {
    background-position: 100% 50%;
  }
  100% {
    background-position: 0% 50%;
  }
}
</style>
