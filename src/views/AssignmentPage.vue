<!-- src/views/AssignmentsPage.vue -->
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
      <div class="heading-row">
        <div>
          <h1>Assignments</h1>
          <p class="assignment-tagline">Deadlines don’t wait. Crush them.</p>
        </div>
        <div class="assignment-actions">
          <button class="btn-primary add-btn" @click="openModal">+ Add Assignment</button>
          <div class="search-wrapper">
            <transition name="search-input">
              <input
                v-if="showSearch"
                v-model="searchQuery"
                type="text"
                class="search-input"
                placeholder="Search assignments…"
              />
            </transition>
          </div>
        </div>
      </div>
      <div class="card-container">
        <!-- Header row only -->
        <div class="card assignment-card">
          <div class="card-header-row">
            <span1 class="header-span">Assignment Title</span1>
            <span1 class="header-span">Courses</span1>
            <span1 class="header-span">Due Date</span1>
            <span1 class="header-span">Status</span1>
            <span1 class="header-span">Options</span1>
          </div>
        </div>

        <!-- Assignment rows wrapper -->
        <div class="assignments-list">
          <div
            v-for="(a, idx) in assignments"
            :key="idx"
            class="card assignment-card assignment-row"
            @click="openDetailsModal(a)"
          >
            <div class="card-row">
              <span class="truncate-title">{{ a.title }}</span>
              <span>{{ a.course }}</span>
              <span>{{ formatDate(a.dueDate) }}</span>
              <span>{{ a.status }}</span>
              <span class="options-buttons">
                <button class="btn-secondary btn-sm" @click.stop="editAssignment(idx)">✎</button>
                <button class="btn-secondary btn-sm" @click.stop="deleteAssignment(idx)">✕</button>
              </span>
            </div>
          </div>
        </div>
        <div v-if="showDetailsModal" class="modal-overlay" @click="closeDetailsModal">
          <div class="modal-content" @click.stop>
            <h3>Assignment Details</h3>
            <p><strong>Title:</strong> {{ selectedAssignment?.title }}</p>
            <p><strong>Course:</strong> {{ selectedAssignment?.course }}</p>
            <p><strong>Due Date:</strong> {{ formatDate(selectedAssignment?.dueDate || '') }}</p>
            <p><strong>Status:</strong> {{ selectedAssignment?.status }}</p>
            <button class="btn-primary" @click="closeDetailsModal">Close</button>
          </div>
        </div>
      </div>

      <!-- Add‑Assignment Modal -->
      <transition name="modal-fade">
        <div v-if="showModal" class="modal-backdrop" @click.self="closeModal">
          <div class="modal">
            <h2>Add Assignment</h2>

            <form @submit.prevent="saveAssignment">
              <label>
                Title
                <input v-model="form.title" type="text" required />
              </label>

              <label>
                Course
                <input v-model="form.course" type="text" required />
              </label>

              <label>
                Due Date
                <input v-model="form.dueDate" type="date" required />
              </label>

              <label>
                Status
                <select v-model="form.status" required>
                  <option value="Pending">Pending</option>
                  <option value="Submitted">Submitted</option>
                  <option value="Graded">Graded</option>
                </select>
              </label>

              <div class="modal-actions">
                <button type="button" class="btn-secondary" @click="closeModal">Cancel</button>
                <button type="submit" class="btn-primary">Save</button>
              </div>
            </form>
          </div>
        </div>
      </transition>
    </main>
  </div>
</template>

<script setup lang="ts">
import { ref, watch, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import axios from 'axios'

const API = 'http://localhost:3000/assignments'

interface Assignment {
  id?: number
  title: string
  course: string
  dueDate: string
  status: string
}

// === Sidebar, search, and logout ===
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

const showSearch = ref(false)
const searchQuery = ref('')
function toggleSearch() {
  showSearch.value = !showSearch.value
}

// === Modal state ===
const showModal = ref(false)
const isEditing = ref(false)
const editId = ref<number | null>(null)

const form = ref<Assignment>({
  title: '',
  course: '',
  dueDate: '',
  status: 'Pending',
})

function openModal() {
  isEditing.value = false
  editId.value = null
  showModal.value = true
  Object.assign(form.value, {
    title: '',
    course: '',
    dueDate: '',
    status: 'Pending',
  })
}

function closeModal() {
  showModal.value = false
  Object.assign(form.value, {
    title: '',
    course: '',
    dueDate: '',
    status: 'Pending',
  })
}

// === Assignments logic ===
const assignments = ref<Assignment[]>([])

async function sendFSMRequest(transition: string, data?: any) {
  try {
    const res = await fetch(API, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        transition,
        data,
      }),
    })
    return await res.json()
  } catch (err) {
    console.error(`❌ FSM Error during ${transition}:`, err)
    return { success: false, assignments: [], error: err }
  }
}

async function fetchAssignments() {
  const res = await sendFSMRequest('FETCH_ASSIGNMENTS')
  if (res.success) {
    assignments.value = res.assignments
  }
}

async function saveAssignment() {
  const payload = { ...form.value }

  try {
    if (isEditing.value && editId.value !== null) {
      payload.id = editId.value
      await sendFSMRequest('UPDATE_ASSIGNMENT', payload)
    } else {
      await sendFSMRequest('ADD_ASSIGNMENT', payload)
    }

    closeModal()
    await fetchAssignments()
  } catch (err) {
    console.error('❌ Error saving assignment:', err)
  }
}

async function deleteAssignment(i: number) {
  const id = assignments.value[i]?.id
  if (!id) return

  try {
    await sendFSMRequest('DELETE_ASSIGNMENT', { id })
    await fetchAssignments()
  } catch (err) {
    console.error('❌ Error deleting assignment:', err)
  }
}

function editAssignment(index: number) {
  const a = assignments.value[index]
  form.value = {
    ...a,
    dueDate: a.dueDate.split('T')[0],
  }
  isEditing.value = true
  editId.value = a.id || null
  showModal.value = true
}

function formatDate(d: string) {
  return new Date(d).toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })
}

// === Details modal ===
const showDetailsModal = ref(false)
const selectedAssignment = ref<Assignment | null>(null)

function openDetailsModal(assignment: Assignment) {
  selectedAssignment.value = assignment
  showDetailsModal.value = true
}

function closeDetailsModal() {
  showDetailsModal.value = false
  selectedAssignment.value = null
}

// Fetch assignments on mount
onMounted(fetchAssignments)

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
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 100;
}

.modal-content {
  background: white;
  padding: 2rem;
  border-radius: 0.75rem;
  max-width: 400px;
  width: 90%;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
}
.truncate-title {
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  display: inline-block;
  max-width: 100%;
}
.nav-btn.active {
  background-color: #003092;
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

.assignments-list {
  padding: auto auto;
  width: 100%; /* no overflow */
  display: flex;
  flex-direction: column; /* always vertical */
  gap: 0.5rem; /* tighten spacing */
}

/* assignment rows use the same grid columns as your header */
.card-row {
  display: grid;
  grid-template-columns: 140px 50px 140px 100px 100px; /* ⬅️ fixed width per column */
  gap: 8rem;
  align-items: center;
  justify-content: center;
  text-align: center;
}

/* shrink the little ✕ button */
.btn-sm {
  padding: 0.25rem 0.45rem;
  font-size: 0.75rem;
}

.options-buttons {
  display: flex;
  justify-content: center;
  gap: 0.5rem;
}

/* ─── Modal ─────────────────────────────────────────────── */
.modal-fade-enter-active,
.modal-fade-leave-active {
  transition: opacity 0.25s;
}
.modal-fade-enter-from,
.modal-fade-leave-to {
  opacity: 0;
}

.modal-backdrop {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.45);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 10000;
}

.modal {
  width: 420px;
  max-width: 90%;
  background: #fff;
  border-radius: 12px;
  padding: 1.75rem 2rem;
  box-shadow: 0 8px 28px rgba(0, 0, 0, 0.15);
}

.modal h2 {
  margin-bottom: 1rem;
  font-family: 'Poppins', sans-serif;
  font-weight: 600;
  font-size: 1.4rem;
}

.modal label {
  display: block;
  font-family: 'Poppins', sans-serif;
  font-size: 0.9rem;
  margin-bottom: 0.85rem;
}

.modal input,
.modal select {
  width: 100%;
  padding: 0.45rem 0.6rem;
  border: 1px solid #ccc;
  border-radius: 6px;
  font-family: 'Roboto', sans-serif;
  margin-top: 0.3rem;
}

.modal-actions {
  display: flex;
  justify-content: flex-end;
  gap: 0.5rem;
  margin-top: 1.2rem;
}

.add-btn {
  padding: 0.6rem 1.2rem;
  background: linear-gradient(45deg, #003092, #176bb4, #f69513);
  color: white;
  background-size: 300% 300%;
  animation: gradientMove 8s ease-in-out infinite;
  border: none;
  border-radius: 6px;
  font-size: 1rem;
  font-weight: bold;
  cursor: pointer;
}

.add-btn:hover {
  background: #003092;
}

/* ─── Search animation ───────────────────────────────────── */
.search-input-enter-from,
.search-input-leave-to {
  width: 0;
  opacity: 0;
}

.search-input-enter-active,
.search-input-leave-active {
  transition:
    width 0.3s ease,
    opacity 0.3s ease;
  overflow: hidden;
}

.search-input-enter-to,
.search-input-leave-from {
  width: 220px; /* same as your normal width */
  opacity: 1;
}

.search-wrapper {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  position: relative;
}

.search-input {
  padding: 0.45rem 0.75rem;
  border: 1.5px solid #f69513;
  border-radius: 6px;
  outline: none;
  font-family: 'Poppins', sans-serif;
  font-size: 0.95rem;
  width: 220px;
  transition: all 0.3s ease;
}

.search-btn {
  background-color: #f69513;
  border: none;
  padding: 0.5rem;
  border-radius: 5px;
  cursor: pointer;
  display: flex;
  align-items: center;
}

.icon-search {
  width: 18px;
  height: 18px;
  transition: filter 0.25s ease;
}

.search-btn:hover .icon-search {
  filter: brightness(0) saturate(100%) sepia(1) hue-rotate(0deg) saturate(600%) brightness(1.1);
}

.icon-search {
  width: 18px;
  height: 18px;
}
.search-btn:hover .icon-search {
  filter: invert(60%) sepia(93%) saturate(650%) hue-rotate(360deg) brightness(100%) contrast(95%);
  transition: filter 0.25s ease;
}
.card-container {
  display: flex;
  flex-wrap: wrap; /* prevent wrapping to a new row */
  gap: 1rem;
  justify-content: space-between;
  width: 100%;
  padding: 2rem 0;
  transition: all 0.3s ease;
}

.card {
  flex: 1 1 auto; /* let it shrink & grow */
  min-width: 150px; /* prevents too small */
  max-width: 100%;
  background: #ffffff;
  border-radius: 12px;
  box-shadow: 0 4px 10px rgba(0, 0, 0, 0.1);
  padding: 1rem;
  color: #003092;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-top: -1.7rem;
  margin-bottom: 1.8rem;
  border: 1px solid #e2e2e2;
  transition: all 0.3s ease;
}

.assignment-card {
  flex-basis: 50px;
  font-family: 'Poppins', sans-serif;
  font-size: large;
}

.card-header-row {
  display: grid;
  grid-template-columns: repeat(5, 1fr); /* 5 equal columns */
  gap: 6rem;
  margin-right: -0.75rem;
  text-align: center;
}

.heading-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  width: 100%;
  margin-bottom: 0.5rem;
}

.assignment-actions {
  display: flex;
  gap: 0.75rem;
}

.btn-primary,
.btn-secondary {
  font-family: 'Poppins', sans-serif;
  font-weight: 600;
  font-size: medium;
  padding: 0.45rem 1rem;
  border: none;
  border-radius: 5px;
  cursor: pointer;
  transition: background 0.3s ease;
}

.btn-primary {
  background-color: #003092;
  color: white;
}

.btn-primary:hover {
  background-color: #ffffff;
  color: #003092;
}

.btn-secondary {
  background-color: #f69513;
  color: white;
}

.btn-secondary:hover {
  background-color: #ffffff;
  color: #f69513;
}

/* ─── Layout shell ─────────────────────────────────────────── */
.dashboard {
  margin-top: 0.5rem;
  display: flex;
  flex-direction: column;
  min-height: 100vh;
  overflow-x: hidden;
}

/* ─── Sidebar ──────────────────────────────────────────────── */
.sidebar {
  position: fixed;
  top: 0;
  left: 0;
  width: 210px;
  height: 100vh;
  padding: 60px 1rem 0rem;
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

/* ─── Main Content ─────────────────────────────────────────── */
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

.assignment-tagline {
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

/* ─── Typography overrides ────────────────────────────────── */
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

/* ─── Sidebar buttons ─────────────────────────────────────── */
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
.nav-btn:hover .icon {
  filter: brightness(0) invert(1);
  transition: filter 0.25s ease;
}

.icon2 {
  width: 20px;
  height: 21px;
}
.nav-btn:hover .icon2 {
  filter: brightness(0) invert(1);
  transition: filter 0.25s ease;
}

.icon3 {
  width: 20px;
  height: 22px;
}
.nav-btn:hover .icon3 {
  filter: brightness(0) invert(1);
  transition: filter 0.25s ease;
}

.icon4 {
  width: 19px;
  height: 16px;
}
.nav-btn:hover .icon4 {
  filter: brightness(0) invert(1);
  transition: filter 0.25s ease;
}

.icon5 {
  width: 17px;
  height: 16px;
}
.nav-btn:hover .icon5 {
  filter: brightness(0) invert(1);
  transition: filter 0.25s ease;
}

.icon6 {
  width: 20px;
  height: 19px;
}
.nav-btn:hover .icon6 {
  filter: brightness(0) invert(1);
  transition: filter 0.25s ease;
}

.icon7 {
  width: 20px;
  height: 19px;
}
.nav-btn:hover .icon7 {
  filter: brightness(0) invert(1);
  transition: filter 0.25s ease;
}

.icon8 {
  width: 18px;
  height: 18px;
}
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

span1 {
  font-size: 1.1rem;
  font-weight: 600;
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
