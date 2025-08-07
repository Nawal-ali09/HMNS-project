<!-- src/views/CoursesPage.vue -->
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
      <div class="header-row">
        <div>
          <h1>Courses</h1>
          <p class="courses-tagline">Stack skills. Level up. Repeat.</p>
        </div>
        <button class="add-course-btn" @click="showAddModal = true">+ Add Course</button>
      </div>

      <div class="courses-list">
        <div class="course-card" v-for="course in courses" :key="course.id">
          <h3>{{ course.title }}</h3>
          <p><strong>Instructor:</strong> {{ course.instructor }}</p>
          <div class="progress-bar">
            <div class="progress-fill" :style="{ width: course.progress + '%' }"></div>
          </div>
          <p class="progress-text">{{ course.progress }}% complete</p>

          <div class="course-actions">
            <button class="edit-btn" @click="editCourse(course)">Edit</button>
            <button class="delete-btn" @click="deleteCourse(course.id)">Delete</button>
          </div>
        </div>
      </div>

      <!-- Modal -->
      <div v-if="showAddModal" class="modal-overlay">
        <div class="modal">
          <h2>{{ isEditing ? 'Edit Course' : 'Add New Course' }}</h2>
          <form @submit.prevent="submitCourse">
            <input v-model="newCourse.title" type="text" placeholder="Course Title" required />
            <input
              v-model="newCourse.instructor"
              type="text"
              placeholder="Instructor Name"
              required
            />
            <input
              v-model.number="newCourse.progress"
              type="number"
              min="0"
              max="100"
              placeholder="Progress %"
              required
            />
            <div class="modal-actions">
              <button type="submit">{{ isEditing ? 'Update' : 'Add' }}</button>
              <button type="button" @click="resetModal">Cancel</button>
            </div>
          </form>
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

// ─── Course Interface and State ──────────────────────────────
interface Course {
  id: number
  title: string
  instructor: string
  progress: number
}

const FSM_URL = 'http://localhost:3000/courses'

const courses = ref<Course[]>([])
const showAddModal = ref(false)
const isEditing = ref(false)
const editingCourseId = ref<number | null>(null)
const newCourse = ref({ title: '', instructor: '', progress: 0 })

// ─── FSM Helper ──────────────────────────────────────────────
async function sendFSMRequest(transition: string, data: any = {}) {
  const res = await fetch(FSM_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ transition, data }),
  })
  return await res.json()
}

// ─── Fetch Courses via FSM ───────────────────────────────────
onMounted(fetchCourses)

async function fetchCourses() {
  try {
    const res = await sendFSMRequest('FETCH_COURSES')
    courses.value = res.courses || []
  } catch (err) {
    console.error('FSM error fetching courses:', err)
  }
}

// ─── Submit Course (Add or Update) via FSM ───────────────────
async function submitCourse() {
  const { title, instructor, progress } = newCourse.value
  if (!title || !instructor) return

  try {
    if (isEditing.value && editingCourseId.value !== null) {
      await sendFSMRequest('UPDATE_COURSE', {
        id: editingCourseId.value,
        title,
        instructor,
        progress,
      })
    } else {
      await sendFSMRequest('ADD_COURSE', { title, instructor, progress })
    }

    await fetchCourses()
    resetModal()
  } catch (err) {
    console.error('FSM error submitting course:', err)
  }
}

// ─── Edit Existing Course ────────────────────────────────────
function editCourse(course: Course) {
  isEditing.value = true
  editingCourseId.value = course.id
  newCourse.value = {
    title: course.title,
    instructor: course.instructor,
    progress: course.progress,
  }
  showAddModal.value = true
}

// ─── Delete Course via FSM ───────────────────────────────────
async function deleteCourse(courseId: number) {
  const confirmDelete = confirm('Are you sure you want to delete this course?')
  if (!confirmDelete) return

  try {
    await sendFSMRequest('DELETE_COURSE', { id: courseId })
    await fetchCourses()
  } catch (err) {
    console.error('FSM error deleting course:', err)
  }
}

// ─── Reset Modal ─────────────────────────────────────────────
function resetModal() {
  showAddModal.value = false
  isEditing.value = false
  editingCourseId.value = null
  newCourse.value = { title: '', instructor: '', progress: 0 }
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
.course-actions {
  display: flex;
  justify-content: space-between;
  margin-top: 1rem;
}

.edit-btn,
.delete-btn {
  padding: 0.4rem 0.8rem;
  border: none;
  border-radius: 6px;
  font-size: 0.85rem;
  font-weight: 600;
  cursor: pointer;
}

.edit-btn {
  background-color: #f69513;
  color: white;
}

.edit-btn:hover {
  background-color: #e28200;
}

.delete-btn {
  background-color: #d9534f;
  color: white;
}

.delete-btn:hover {
  background-color: #c9302c;
}

.courses-list {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
  gap: 1.2rem;
  margin-top: 1rem;
  width: 100%;
}

.course-card {
  padding: 1rem;
  background: #fff;
  border: 1px solid #ccc;
  border-radius: 12px;
  box-shadow: 0 2px 5px rgba(0, 0, 0, 0.08);
}

.course-card h3 {
  font-size: 1.2rem;
  margin-bottom: 0.5rem;
  font-weight: 600;
}

.progress-bar {
  height: 10px;
  background: #eee;
  border-radius: 5px;
  margin: 0.5rem 0;
  overflow: hidden;
}

.progress-fill {
  height: 100%;
  background: linear-gradient(45deg, #003092, #176bb4, #f69513);
  transition: width 0.4s ease;
}

.progress-text {
  font-size: 0.85rem;
  color: #333;
}

.header-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  width: 100%;
  gap: 1rem;
  margin-top: 0.5rem;
  margin-bottom: 0.5rem;
}

.add-course-btn {
  padding: 0.6rem 1.1rem;
  font-size: 0.9rem;
  font-weight: 600;
  background: linear-gradient(45deg, #003092, #176bb4, #f69513);
  border: none;
  border-radius: 6px;
  color: white;
  cursor: pointer;
  background-size: 300% 300%;
  animation: gradientMove 8s ease-in-out infinite;
}

.add-course-btn:hover {
  background: #003092;
}

.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.4);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 9999;
}

.modal {
  background: white;
  padding-top: 0.5rem;
  padding-right: 3.2rem;
  padding-left: 1.85rem;
  padding-bottom: 1rem;
  border-radius: 10px;
  width: 90%;
  max-width: 400px;
}

.modal h2 {
  display: flex;
  justify-content: center;
  align-items: center;
  margin-bottom: 1rem;
}

.modal input {
  width: 100%;
  padding: 0.6rem;
  margin-bottom: 0.8rem;
  border: 1px solid #ccc;
  border-radius: 6px;
}

.modal-actions {
  display: flex;
  justify-content: space-between;
  gap: 1rem;
}

.modal-actions button {
  flex: 1;
  padding: 0.6rem;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  font-weight: bold;
}

.modal-actions button:first-child {
  background: #003092;
  color: white;
}

.modal-actions button:last-child {
  background: #eee;
  color: #003092;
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

.courses-tagline {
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
