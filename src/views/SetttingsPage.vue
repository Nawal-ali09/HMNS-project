<!-- src/views/SettingsPage.vue -->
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
      <button1 class="sidebar-toggle" @click="toggleSidebar" aria-label="Toggle sidebar">
        <span class="bar bar1"></span>
        <span class="bar bar2"></span>
        <span class="bar bar3"></span>
      </button1>

      <img src="/Admin Logo.png" alt="Logo" class="brand-logo" />

      <div class="user-display">
        <transition name="fade" mode="out-in">
          <span class="greeting-text" :key="greeting">{{ greeting }}</span>
        </transition>
      </div>
    </header>

    <!-- ─── Main Content ────────────────────────────────────── -->
    <main class="content">
      <h1>Settings</h1>
      <p class="settings-tagline">Tweak it, flip it, make it yours.</p>

      <!-- ─── Account Management ───────────────────────────── -->
      <!-- <div class="settings-card">
        <h2>Account Management</h2> -->

      <!-- Change Password -->
      <!-- <div style="margin-top: 1.5rem">
          <h3>Change Password</h3>
          <input v-model="currentPassword" placeholder="Current Password" type="password" />
          <input v-model="newPassword" placeholder="New Password" type="password" />
          <input v-model="confirmPassword" placeholder="Confirm New Password" type="password" />
          <button @click="changePassword">Update Password</button>
        </div> -->

      <!-- Update Email -->
      <!-- <div style="margin-top: 2rem">
          <h3>Update Email Address</h3>
          <input v-model="newEmail" placeholder="New Email" type="email" />
          <button @click="updateEmail">Update Email</button>
        </div> -->

      <!-- Delete Account -->
      <!-- <div style="margin-top: 2rem">
          <h3>Delete Account</h3>
          <button class="danger-button" @click="confirmDelete">Delete Account</button>
        </div>
      </div> -->
      <div class="settings-card">
        <h2>Appearance</h2>

        <!-- Dark Mode Toggle -->
        <div style="margin-top: 1.5rem">
          <h3>Dark Mode</h3>
          <label>
            <input type="checkbox" v-model="isDarkMode" @change="toggleDarkMode" />
            Enable Dark Mode
          </label>
        </div>

        <!-- Accent Color Selector -->
        <div style="margin-top: 2rem">
          <h3>Accent Color</h3>
          <div style="display: flex; gap: 0.5rem; flex-wrap: wrap">
            <button
              v-for="color in accentOptions"
              :key="color.name"
              :style="{ background: color.gradient }"
              class="accent-button"
              @click="setAccentColor(color)"
            >
              {{ color.name }}
            </button>
          </div>
        </div>
      </div>
    </main>
  </div>
</template>

<script setup lang="ts">
import { onMounted, ref, watch } from 'vue'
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

// const userEmail = localStorage.getItem('userEmail') || ''

// Refs for password change
// const currentPassword = ref('')
// const newPassword = ref('')
// const confirmPassword = ref('')

// Ref for email update
// const newEmail = ref('')

// Change password logic (REAL BACKEND)
// async function changePassword() {
//   if (newPassword.value !== confirmPassword.value) {
//     alert('New passwords do not match.')
//     return
//   }

//   if (newPassword.value.length < 6) {
//     alert('New password must be at least 6 characters.')
//     return
//   }

//   try {
//     const res = await fetch('http://localhost:5000/api/change-password', {
//       method: 'PUT',
//       headers: { 'Content-Type': 'application/json' },
//       body: JSON.stringify({
//         email: userEmail,
//         currentPassword: currentPassword.value,
//         newPassword: newPassword.value,
//       }),
//     })

//     const data = await res.json()
//     if (!res.ok) throw new Error(data.message)
//     alert(data.message)

//     currentPassword.value = ''
//     newPassword.value = ''
//     confirmPassword.value = ''
//   } catch (err) {
//     if (err instanceof Error) {
//       alert(err.message)
//     } else {
//       alert('An unknown error occurred.')
//     }
//   }
// }

// Update email logic
// async function updateEmail() {
//   if (!newEmail.value.includes('@')) {
//     alert('Enter a valid email.')
//     return
//   }

//   try {
//     const res = await fetch('http://localhost:5000/api/update-email', {
//       method: 'PUT',
//       headers: { 'Content-Type': 'application/json' },
//       body: JSON.stringify({
//         currentEmail: userEmail,
//         newEmail: newEmail.value,
//       }),
//     })

//     const data = await res.json()
//     if (!res.ok) throw new Error(data.message)
//     alert(data.message)

//     localStorage.setItem('userEmail', newEmail.value)
//     newEmail.value = ''
//   } catch (err) {
//     if (err instanceof Error) {
//       alert(err.message)
//     } else {
//       alert('An unknown error occurred.')
//     }
//   }
// }

// Delete account logic
// async function confirmDelete() {
//   if (!confirm('Are you sure you want to delete your account? This cannot be undone.')) return

//   try {
//     const res = await fetch('http://localhost:5000/api/delete-account', {
//       method: 'DELETE',
//       headers: { 'Content-Type': 'application/json' },
//       body: JSON.stringify({ email: userEmail }),
//     })

//     const data = await res.json()
//     if (!res.ok) throw new Error(data.message)
//     alert(data.message)

//     localStorage.removeItem('userEmail')
//     router.push('/login')
//   } catch (err) {
//     if (err instanceof Error) {
//       alert(err.message)
//     } else {
//       alert('An unknown error occurred.')
//     }
//   }
// }

// Appearance: Dark mode and accent color
const isDarkMode = ref(localStorage.getItem('theme') === 'dark')

const accentOptions = [
  { name: 'Blue', gradient: 'linear-gradient(45deg, #003092, #176bb4)' },
  { name: 'Orange', gradient: 'linear-gradient(45deg, #f69513, #f9b64d)' },
  { name: 'Purple', gradient: 'linear-gradient(45deg, #6a11cb, #2575fc)' },
]

function toggleDarkMode() {
  const mode = isDarkMode.value ? 'dark' : 'light'
  localStorage.setItem('theme', mode)
  document.body.classList.toggle('dark-mode', isDarkMode.value)
}

function setAccentColor(color: { name: string; gradient: string }) {
  document.documentElement.style.setProperty('--accent-gradient', color.gradient)
  localStorage.setItem('accentColor', color.gradient)
}

onMounted(() => {
  if (localStorage.getItem('theme') === 'dark') {
    document.body.classList.add('dark-mode')
    isDarkMode.value = true
  }

  const savedGradient = localStorage.getItem('accentColor')
  if (savedGradient) {
    document.documentElement.style.setProperty('--accent-gradient', savedGradient)
  }
})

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
.settings-card {
  width: 100%;
  max-width: 350px;
  background-color: #ffffff;
  border-radius: 12px;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.08);
  padding-top: 0.5rem;
  padding-left: 1.85rem;
  padding-bottom: 1rem;
  margin-bottom: 2rem;
  transition: all 0.3s ease-in-out;
}

.settings-card:hover {
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.2);
}

:root {
  --accent-gradient: linear-gradient(45deg, #003092, #176bb4, #f69513);
}

h1,
h3,
.settings-tagline {
  background: var(--accent-gradient);
  background-clip: text;
  -webkit-background-clip: text;
  color: transparent;
  -webkit-text-fill-color: transparent;
}

/* Dark Mode */
body.dark-mode {
  background-color: #1e1e1e;
  color: #f1f1f1;
}

body.dark-mode .sidebar,
body.dark-mode .top-bar,
body.dark-mode .content {
  background-color: #2a2a2a;
  color: #f1f1f1;
}

body.dark-mode input,
body.dark-mode button {
  background-color: #333;
  color: white;
  border: 1px solid #555;
}

/* Accent buttons */
.accent-button {
  padding: 0.5rem 1rem;
  border: none;
  border-radius: 6px;
  color: white;
  font-weight: 600;
  cursor: pointer;
  font-size: 0.9rem;
}
input {
  display: block;
  width: 100%;
  padding: 0.6rem;
  margin: 0.4rem 0;
  font-size: 1rem;
  border: 1px solid #ccc;
  border-radius: 4px;
}

button {
  padding: 0.6rem 1rem;
  font-weight: bold;
  border: none;
  border-radius: 4px;
  background-color: #003092;
  color: white;
  cursor: pointer;
  margin-top: 0.5rem;
  transition: background 0.3s ease;
}

button:hover {
  background-color: #fff;
  color: #003092;
}

.danger-button {
  background-color: #e53935;
  color: #fff;
  padding: 0.6rem 1rem;
  font-weight: bold;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  transition: background 0.3s ease;
}

.danger-button:hover {
  background-color: #ffffff;
  color: #e53935;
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
  transition: opacity 0.8s ease;
}
.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

.greeting-text {
  position: absolute;
  transition: opacity 0.5s ease-in-out;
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

.sidebar {
  position: fixed;
  top: 0;
  left: 0;
  width: 210px;
  height: 100vh;
  padding: 60px 1rem 0;
  background: #ffffff;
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
  background: #ffffff;
  text-decoration: none;
  font-weight: 550;
  font-family: 'Poppins', sans-serif;
  padding: 0.5rem 0.2rem;
}

.dashboard-link:hover {
  background-color: #003092;
  color: #ffffff;
}

.assignments-link:hover {
  background-color: #176bb4;
  color: #ffffff;
}

.schedule-link:hover {
  background-color: #f69513;
  color: #ffffff;
}

.chats-link:hover {
  background-color: #003092;
  color: #ffffff;
}

.resources-link:hover {
  background-color: #176bb4;
  color: #ffffff;
}

.notes-link:hover {
  background-color: #f69513;
  color: #ffffff;
}

.courses-link:hover {
  background-color: #003092;
  color: #ffffff;
}

.settings-link:hover {
  background-color: #176bb4;
  color: #ffffff;
}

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
  padding: 0.4rem 1.1rem;
  font-size: 0.95rem;
  font-weight: 600;
  border: none;
  border-radius: 4px;
  background: linear-gradient(45deg, #003092, #176bb4, #f69513);
  color: #ffffff;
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
  background: #ffffff;
  color: #003092;
}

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

.settings-tagline {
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
h2,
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

h2 {
  font-size: 1.5rem;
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
