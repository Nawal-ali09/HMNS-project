<!-- src/components/Dashboard.vue -->
<template>
  <div class="dashboard" :class="{ 'sidebar-open': isSidebarOpen }">
    <!-- ─── Sidebar ─────────────────────────────────────────── -->
    <aside class="sidebar" :class="{ open: isSidebarOpen }">
      <nav class="nav">
        <ul>
          <li>
            <router-link to="/dashboard" class="nav-btn dashboard-link" exact-active-class="active">
              <!-- icon -->
              <img src="/dashboard.png" alt="" class="icon" />

              <!-- text -->
              <span>Dashboard</span>
            </router-link>
          </li>
          <li>
            <router-link
              to="/assignments"
              class="nav-btn assignments-link"
              exact-active-class="active"
            >
              <!-- icon -->
              <img src="/ClipboardText.png" alt="" class="icon2" />

              <!-- text -->
              <span>Assignments</span>
            </router-link>
          </li>
          <li>
            <router-link to="/schedule" class="nav-btn schedule-link" exact-active-class="active">
              <!-- icon -->
              <img src="/Calendar.png" alt="" class="icon3" />

              <!-- text -->
              <span>Schedule</span>
            </router-link>
          </li>
          <li>
            <router-link to="/resources" class="nav-btn resources-link" exact-active-class="active">
              <!-- icon -->
              <img src="/Resources.png" alt="" class="icon5" />

              <!-- text -->
              <span>Resources</span>
            </router-link>
          </li>

          <li>
            <router-link to="/notes" class="nav-btn notes-link" exact-active-class="active">
              <!-- icon -->
              <img src="/Notes.png" alt="" class="icon6" />

              <!-- text -->
              <span>Notes</span>
            </router-link>
          </li>
          <li>
            <router-link to="/courses" class="nav-btn courses-link" exact-active-class="active">
              <!-- icon -->
              <img src="/Courses.png" alt="" class="icon7" />

              <!-- text -->
              <span>Courses</span>
            </router-link>
          </li>
          <li>
            <router-link to="/settings" class="nav-btn settings-link" exact-active-class="active">
              <!-- icon -->
              <img src="/Settings.png" alt="" class="icon8" />

              <!-- text -->
              <span>Settings</span>
            </router-link>
          </li>
        </ul>
      </nav>
      <button class="logout-btn sidebar-logout" @click="confirmLogout">Log Out</button>
    </aside>

    <!-- ─── Top Bar ─────────────────────────────────────────── -->
    <header class="top-bar">
      <!-- toggle button -->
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
      <h1>Welcome to the Dashboard</h1>
      <p class="dashboard-tagline">Control center for your success.</p>
      <div class="card-container">
        <!-- Recently Enrolled Courses -->
        <div class="card enroll_courses-card">
          <div class="enroll-header">
            <router-link to="/courses" style="text-decoration: none">
              <span>Recent Enrolled Courses</span>
            </router-link>
          </div>

          <div class="course-card-container">
            <div v-for="course in courses.slice(0, 2)" :key="course.id" class="course-card">
              <div class="course-title">{{ truncateTitle(course.title) }}</div>
              <div class="progress-bar-container">
                <div class="progress-bar-fill" :style="{ width: course.progress + '%' }"></div>
              </div>
              <div class="progress-text">{{ course.progress }}%</div>
            </div>
          </div>
        </div>
        <div class="card Resources-card">
          <div class="resources-header">
            <router-link to="/resources" style="text-decoration: none">
              <span>Your Resources</span>
            </router-link>
          </div>

          <div class="resource-card-container">
            <div v-for="resource in resources.slice(0, 3)" :key="resource.id" class="resource-card">
              <div class="resource-title">
                <img src="/PDF_Icon.png" alt="PDF Icon" class="pdf-icon" />
                {{ truncateTitle(resource.name) }}
              </div>
              <a :href="resource.url" download class="download-button" title="Download">
                Download</a
              >
            </div>
          </div>
        </div>
        <div class="card calender-card">
          <span class="calendar-title">Calendar</span>
          <div class="calendar-container">
            <CustomCalendar />
          </div>
        </div>

        <div class="card hours_spent-card">
          <span>Hours Spent</span>
          <div style="width: 100%; height: 100%; padding-top: 1rem">
            <Bar
              :data="chartData"
              :options="{
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                  legend: { display: false },
                  tooltip: {
                    callbacks: {
                      label: (ctx) => `${ctx.raw.toFixed(1)} hrs`,
                    },
                  },
                },
                scales: {
                  x: { ticks: { font: { family: 'Poppins' } } },
                  y: {
                    beginAtZero: true,
                    ticks: {
                      callback: (val) => val + ' Hrs',
                      font: { family: 'Poppins' },
                    },
                  },
                },
              }"
            />
          </div>
        </div>
        <div class="card performences-card quote-card">
          <transition name="fade" mode="out-in">
            <div class="quote-content" :key="quote">
              <h3>Quote of the Day</h3>
              <blockquote class="quote-text">"{{ quote }}"</blockquote>
              <p class="quote-author">— {{ author }}</p>
            </div>
          </transition>
        </div>
        <div class="card to_do_list-card" @click="showToDoModal = true">
          <!-- Header Section -->
          <div class="todo-header-container">
            <span class="todo-header">To Do List</span>
          </div>

          <!-- Task List Section -->
          <div class="task-stack">
            <div
              v-for="task in tasks.slice(0, 25)"
              :key="task.id"
              :class="['task-card', { done: task.done }]"
            >
              <div class="task-text">{{ task.text }}</div>
              <div class="task-meta">{{ formatDate(task.createdAt) }}</div>
            </div>

            <div v-if="tasks.length === 0" class="task-card empty">
              Click the card to add the task :)
            </div>
          </div>
        </div>

        <!-- To Do Modal -->
        <div v-if="showToDoModal" class="todo-modal-overlay" @click.self="showToDoModal = false">
          <div class="todo-modal-content">
            <div class="modal-header">
              <h2>📝 Your Tasks</h2>
              <button class="close-btn" @click="showToDoModal = false">×</button>
            </div>

            <input
              v-model="newTask"
              @keyup.enter="addTask"
              placeholder="Add a new task... (Press Enter to Add task)"
              class="todo-input"
            />

            <ul class="todo-items">
              <li v-for="task in tasks" :key="task.id" :class="['todo-item', { done: task.done }]">
                <label>
                  <input type="checkbox" :checked="task.done" @change="toggleTask(task.id)" />
                  {{ task.text }}
                </label>
                <span class="task-date">{{ formatDate(task.createdAt) }}</span>
                <button class="delete-btn" @click.stop="deleteTask(task.id)">✕</button>
              </li>
              <li v-if="tasks.length === 0" class="empty-msg">Nothing here yet...</li>
            </ul>
          </div>
        </div>

        <!-- Notes Card  -->
        <div class="card Notes-card">
          <div class="notes-header">
            <router-link to="/notes" style="text-decoration: none">
              <span>Notes</span>
            </router-link>
          </div>

          <div class="notes-card-container">
            <div v-for="note in notes.slice(0, 3)" :key="note.id" class="notes-card">
              <div class="notes-title">{{ truncateTitle(note.title) }}</div>
              <div class="notes-content">{{ truncateContent(note.content) }}</div>
            </div>
          </div>
        </div>
        <div class="card pending_assignments-card">
          <div class="assignments-header">
            <router-link to="/assignments" style="text-decoration: none">
              <span>Pending Assignments</span>
            </router-link>
          </div>

          <div class="assignments-card-container">
            <div
              v-for="assignment in assignments.slice(0, 3)"
              :key="assignment.id"
              class="assignment-card"
            >
              <div class="assignment-title">
                {{ truncateTitle(assignment.title) }}
                <span10 class="status-badge">Pending</span10>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  </div>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()
const isSidebarOpen = ref(localStorage.getItem('isSidebarOpen') === 'true')

// Watch and persist changes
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

// Hour Spent Section
import { onMounted, onUnmounted } from 'vue'
import dayjs from 'dayjs'

const dailyTimeSpent = ref<Record<string, number>>(
  JSON.parse(localStorage.getItem('dailyTimeSpent') || '{}'),
)

let timer: number

onMounted(() => {
  timer = setInterval(() => {
    const today = dayjs().format('YYYY-MM-DD')
    if (!dailyTimeSpent.value[today]) {
      dailyTimeSpent.value[today] = 0
    }
    dailyTimeSpent.value[today] += 1 // increase by 1 second
    localStorage.setItem('dailyTimeSpent', JSON.stringify(dailyTimeSpent.value))
  }, 1000)
})

onUnmounted(() => {
  clearInterval(timer)
})

import { computed } from 'vue'

const chartData = computed(() => {
  const labels = Object.keys(dailyTimeSpent.value).slice(-7) // last 7 days
  const data = labels.map((date) => +(dailyTimeSpent.value[date] / 3600).toFixed(2)) // minutes

  return {
    labels,
    datasets: [
      {
        label: 'Time Spent (hrs)',
        data,
        backgroundColor: ['#003092', '#176bb4', '#f69513'], // ✅ Change bar color here (e.g., green)
        borderRadius: 6, // Optional: rounded corners
        barThickness: 35, // Optional: thickness of each bar
      },
    ],
  }
})

import { Bar } from 'vue-chartjs'
import {
  Chart as ChartJS,
  Title,
  Tooltip,
  Legend,
  BarElement,
  CategoryScale,
  LinearScale,
} from 'chart.js'

ChartJS.register(Title, Tooltip, Legend, BarElement, CategoryScale, LinearScale)

// quote card
import { onBeforeUnmount } from 'vue'

const quotes = [
  {
    text: 'Success is the sum of small efforts, repeated day in and day out.',
    author: 'Robert Collier',
  },
  { text: 'Don’t watch the clock; do what it does. Keep going.', author: 'Sam Levenson' },
  { text: 'The future depends on what you do today.', author: 'Mahatma Gandhi' },
  { text: 'Push yourself, because no one else is going to do it for you.', author: 'Unknown' },
  { text: 'It’s not about having time. It’s about making time.', author: 'Unknown' },
  {
    text: 'Education is the most powerful weapon which you can use to change the world.',
    author: 'Nelson Mandela',
  },
  {
    text: 'Live as if you were to die tomorrow. Learn as if you were to live forever.',
    author: 'Mahatma Gandhi',
  },
  { text: 'An investment in knowledge pays the best interest.', author: 'Benjamin Franklin' },
  {
    text: 'Learning is not attained by chance; it must be sought for with ardor and diligence.',
    author: 'Abigail Adams',
  },
  {
    text: 'The beautiful thing about learning is that no one can take it away from you.',
    author: 'B.B. King',
  },
  {
    text: 'A person who never made a mistake never tried anything new.',
    author: 'Albert Einstein',
  },
  { text: 'The secret of getting ahead is getting started.', author: 'Mark Twain' },
  { text: 'There are no shortcuts to any place worth going.', author: 'Beverly Sills' },
  {
    text: 'The only place where success comes before work is in the dictionary.',
    author: 'Vidal Sassoon',
  },
  {
    text: 'If today you are a little bit better than you were yesterday, then that’s enough.',
    author: 'David A. Bednar',
  },
  {
    text: 'I find that the harder I work, the more luck I seem to have.',
    author: 'Thomas Jefferson',
  },
  { text: 'Failure is the tuition you pay for success.', author: 'Walter Brunell' },
  { text: 'Practice makes progress, not perfect.', author: 'Unknown' },
  {
    text: 'You may be disappointed if you fail, but you’ll be doomed if you don’t try.',
    author: 'Beverly Sills',
  },
  {
    text: 'If we wait until we’re ready, we’ll be waiting for the rest of our lives.',
    author: 'Lemony Snicket',
  },
  {
    text: 'Study while others are sleeping; work while others are loafing; prepare while others are playing; and dream while others are wishing.',
    author: 'William Arthur Ward',
  },
  { text: 'It always seems impossible until it’s done.', author: 'Nelson Mandela' },
  { text: 'Start where you are. Use what you have. Do what you can.', author: 'Arthur Ashe' },
  {
    text: 'You don’t have to be great to start, but you have to start to be great.',
    author: 'Zig Ziglar',
  },
  {
    text: 'Success is stumbling from failure to failure with no loss of enthusiasm.',
    author: 'Winston Churchill',
  },
  { text: 'The expert in anything was once a beginner.', author: 'Helen Hayes' },
  { text: 'A goal without a plan is just a wish.', author: 'Antoine de Saint‑Exupéry' },
  {
    text: 'If you cannot do great things, do small things in a great way.',
    author: 'Napoleon Hill',
  },
  {
    text: 'Education is not the learning of facts but the training of the mind to think.',
    author: 'Albert Einstein',
  },
  {
    text: 'Success is no accident. It is hard work, perseverance, learning, studying, sacrifice and love of what you are doing.',
    author: 'Pelé',
  },
  { text: 'You will find the key to success under the alarm clock.', author: 'Benjamin Franklin' },
  {
    text: 'Do something today that your future self will thank you for.',
    author: 'Sean Patrick Flanery',
  },
  {
    text: 'Without ambition one starts nothing. Without work one finishes nothing.',
    author: 'Ralph Waldo Emerson',
  },
  { text: 'The mind is not a vessel to be filled, but a fire to be kindled.', author: 'Plutarch' },
  { text: 'Learning never exhausts the mind.', author: 'Leonardo da Vinci' },
  { text: 'A journey of a thousand miles begins with a single step.', author: 'Lao Tzu' },
  { text: 'Strive for progress, not perfection.', author: 'Unknown' },
  {
    text: 'You are never too old to set another goal or to dream a new dream.',
    author: 'C.S. Lewis',
  },
  {
    text: 'Develop a passion for learning. If you do, you will never cease to grow.',
    author: 'Anthony J. D’Angelo',
  },
  { text: 'What you learn today is what you’ll become tomorrow.', author: 'Unknown' },
  { text: 'The roots of education are bitter, but the fruit is sweet.', author: 'Aristotle' },
  {
    text: 'Nothing is possible if you think it’s impossible. Think positive and work hard.',
    author: 'Napoleon Hill',
  },
  {
    text: 'Learn from yesterday, live for today, hope for tomorrow. The important thing is not to stop questioning.',
    author: 'Albert Einstein',
  },
  {
    text: 'The more that you read, the more things you will know. The more that you learn, the more places you’ll go.',
    author: 'Dr. Seuss',
  },
  {
    text: 'I really appreciate people who correct me, because without them, I might have been repeating mistakes for a long time.',
    author: 'Mufti Menk',
  },
  { text: 'Motivation comes from working on things we care about.', author: 'Sheryl Sandberg' },
  { text: 'The best way to predict the future is to create it.', author: 'Peter Drucker' },
  {
    text: 'I have not failed. I’ve just found 10,000 ways that won’t work.',
    author: 'Thomas Edison',
  },
  {
    text: 'Everything is theoretically impossible until it is done.',
    author: 'Robert A. Heinlein',
  },
  {
    text: 'Logic will get you from A to B. Imagination will take you everywhere.',
    author: 'Albert Einstein',
  },
]

const quote = ref('')
const author = ref('')
let intervalId: number

const getRandomQuote = () => {
  const random = quotes[Math.floor(Math.random() * quotes.length)]
  quote.value = random.text
  author.value = random.author
}

onMounted(() => {
  getRandomQuote()
  intervalId = window.setInterval(getRandomQuote, 7000) // every 30 seconds
})

onBeforeUnmount(() => {
  clearInterval(intervalId)
})

//To do list
import axios from 'axios'

const showToDoModal = ref(false)
const newTask = ref('')

interface Task {
  id: number
  text: string
  done: boolean
  createdAt: string
}

const tasks = ref<Task[]>([])

// FSM FETCH
async function fetchTasks() {
  try {
    const res = await axios.post('http://localhost:3000/todos', {
      transition: 'FETCH_TASKS',
    })
    tasks.value = res.data.tasks
  } catch (err) {
    console.error('❌ FSM error fetching tasks:', err)
  }
}

// FSM ADD
async function addTask() {
  const trimmed = newTask.value.trim()
  if (!trimmed) return

  try {
    await axios.post('http://localhost:3000/todos', {
      transition: 'ADD_TASK',
      data: { text: trimmed },
    })
    newTask.value = ''
    await fetchTasks()
  } catch (err) {
    console.error('❌ FSM error adding task:', err)
  }
}

// FSM TOGGLE
async function toggleTask(id: number) {
  const task = tasks.value.find((t) => t.id === id)
  if (!task) return

  try {
    await axios.post('http://localhost:3000/todos', {
      transition: 'TOGGLE_TASK',
      data: { id: task.id, done: !task.done },
    })
    await fetchTasks()
  } catch (err) {
    console.error('❌ FSM error toggling task:', err)
  }
}

// FSM DELETE
async function deleteTask(id: number) {
  try {
    await axios.post('http://localhost:3000/todos', {
      transition: 'DELETE_TASK',
      data: { id },
    })
    await fetchTasks()
  } catch (err) {
    console.error('❌ FSM error deleting task:', err)
  }
}

function formatDate(dateStr: string): string {
  const date = new Date(dateStr)
  return date.toLocaleString(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
  })
}

onMounted(() => {
  fetchTasks()
})

//Calendar Card
import CustomCalendar from '../components/CustomCalendar.vue'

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

//Recent Enrolled Courses card
const courses = ref<{ id: number; title: string }[]>([])

onMounted(async () => {
  try {
    const response = await axios.get('http://localhost:5000/courses')
    courses.value = response.data
  } catch (error) {
    console.error('Error fetching courses:', error)
  }
})

const truncateTitle = (title: string, maxLength = 50) => {
  return title.length > maxLength ? title.slice(0, maxLength).trim() + '...' : title
}

//Recent Resources card
const resources = ref<{ id: number; name: string; url: string }[]>([])

onMounted(async () => {
  try {
    const response = await axios.get('http://localhost:5000/resources')
    resources.value = response.data.reverse() // Show most recent first
  } catch (error) {
    console.error('Error fetching resources:', error)
  }
})

//Notes Card

const notes = ref<Array<{ id: number; title: string; content: string }>>([])

const truncateContent = (content: string) => {
  const maxLength = 83
  return content.length > maxLength ? content.slice(0, maxLength) + '...' : content
}

onMounted(async () => {
  try {
    const res = await axios.get('http://localhost:5000/notes') // Replace with your actual backend route
    notes.value = res.data.reverse() // Show most recent notes first
  } catch (err) {
    console.error('Failed to fetch notes:', err)
  }
})

//Pending Assignment Card
const assignments = ref<Array<{ id: number; title: string; status: string }>>([])

onMounted(async () => {
  try {
    const res = await axios.get('http://localhost:5000/assignments')
    const data: { id: number; title: string; status: string }[] = res.data

    console.log('Fetched assignments:', data)

    // Filter only those with status === 'pending'
    assignments.value = data.filter((a) => a.status.toLowerCase() === 'pending').reverse()
  } catch (err) {
    console.error('Failed to fetch assignments:', err)
  }
})
</script>

<style scoped>
.task-meta,
.task-date {
  font-size: 0.75rem;
  color: #999;
  margin-top: 4px;
}

.task-card .task-text {
  font-weight: 500;
}

.task-stack {
  display: flex;
  flex-direction: column;
  gap: 0.6rem;
  overflow-y: auto;
  max-height: 100%;
  word-wrap: break-word;
  overflow-wrap: break-word;
  max-width: 100%;
  margin-top: 1rem;
}

.task-card {
  background: #fafafa;
  padding-top: 0.5rem;
  padding-bottom: 0.5rem;
  padding-left: 0.5rem;
  padding-right: 6rem;
  border-radius: 12px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.08);
  transition: transform 0.9s ease;
  word-wrap: break-word;

  overflow-wrap: break-word;
  justify-content: center;
  align-items: center;
  font-family: 'Poppins', sans-serif;
  font-weight: 500;
}

.task-card.done {
  color: #aaa;
  text-decoration: line-through;
  background: #f4f4f4;
}

.task-card.empty {
  font-style: italic;
  color: #888;
  text-align: center;
}

.card-task-preview {
  margin-top: 0.6rem;
  list-style: none;
  padding: 0;
  font-size: 0.9rem;
  color: #c52323;
  font-family: 'Poppins', sans-serif;
}

.card-task-preview li {
  margin-bottom: 0.3rem;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.card-task-preview li.done {
  text-decoration: line-through;
  color: #aaa;
}

.empty-preview {
  color: #999;
  font-style: italic;
}

.todo-modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(240, 240, 240, 0.75);
  backdrop-filter: blur(6px);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 999;
}

.todo-modal-content {
  background: #fffdfb;
  border-radius: 20px;
  padding: 2rem;
  width: 90%;
  max-width: 520px;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.08);
  font-family: 'Helvetica Neue', 'San Francisco', 'Poppins', sans-serif;
  position: relative;
  transition:
    transform 0.2s ease,
    opacity 0.2s ease;
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1.5rem;
}

.modal-header h2 {
  font-size: 1.5rem;
  font-weight: 600;
  color: #222;
  margin: 0;
}

.close-btn {
  background: none;
  border: none;
  font-size: 1.5rem;
  color: #aaa;
  cursor: pointer;
  transition: color 0.2s ease;
}

.close-btn:hover {
  color: #000;
}

.todo-input {
  width: 100%;
  padding-top: 0.7rem;
  padding-bottom: 0.7rem;
  padding-right: -10rem;
  margin-bottom: 1.25rem;
  font-size: 1rem;
  border: 1px solid #e0e0e0;
  border-radius: 10px;
  background-color: #fafafa;
  transition: border 0.2s ease;
}

.todo-input:focus {
  outline: none;
  border-color: #003aaf;
}

.todo-items {
  list-style: none;
  padding: 0;
  margin: 0;
}

.todo-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0.6rem 0.4rem;
  border-bottom: 1px solid #f0f0f0;
  transition: background 0.2s;
}

.todo-item label {
  display: flex;
  align-items: center;
  gap: 0.6rem;
  font-size: 1rem;
  color: #333;
}

.todo-item input[type='checkbox'] {
  transform: scale(1.2);
  cursor: pointer;
}

.todo-item.done label {
  text-decoration: line-through;
  color: #aaa;
}

.delete-btn {
  background: none;
  border: none;
  font-size: 1.2rem;
  color: #ccc;
  cursor: pointer;
  transition: color 0.2s ease;
}

.delete-btn:hover {
  color: #ff3b30;
}

.empty-msg {
  text-align: center;
  color: #aaa;
  font-size: 0.95rem;
  padding-top: 1rem;
}

/*Quote Card Display*/
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.6s ease;
}
.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

.quote-card {
  display: flex;
  justify-content: center;
  align-items: center;
  text-align: center;
}

.quote-content {
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  padding: 1rem;
  gap: 0.75rem;
}

.quote-text {
  font-size: 1.1rem;
  font-style: italic;
  margin: 1rem 0;
  line-height: 1.5;
}

.quote-author {
  font-size: 0.95rem;
  text-align: right;
  font-weight: 500;
  opacity: 0.9;
}

.hours_spent-card {
  height: 50px; /* optionally increase if needed */
  display: flex;
  flex-direction: column;
  justify-content: flex-start;
  font-family: 'Poppins', sans-serif;
  font-size: large;
  padding-bottom: -2rem;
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
  align-items: flex-start;
  justify-content: flex-start;
  margin-top: -1.7rem;
  margin-bottom: 1.8rem;
  border: 1px solid #e2e2e2;
  transition: all 0.3s ease;
  cursor: pointer;
  transition: box-shadow 0.2s;
}

.card:hover {
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.2);
}

/* Custom sizes */
.enroll_courses-card {
  flex-basis: 240px;
  height: 250px;
  font-family: 'Poppins', sans-serif;
  font-size: large;
  overflow: hidden;
}

.enroll_courses-card {
  display: flex;
  flex-direction: column;
}

.enroll-header {
  margin-bottom: 1.5rem;
}

.course-card-container {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  width: 100%; /* ✅ make it responsive to parent */
  max-width: 590px; /* ✅ optional limit */
  min-width: 200px;
}

.course-title {
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.course-card {
  padding-top: 1rem;
  padding-bottom: 1rem;
  padding-left: 1rem;
  padding-right: 1rem;
  text-overflow: ellipsis;
  white-space: nowrap;
  overflow: hidden;
  border: 1px solid #ddd;
  border-radius: 8px;
  background-color: #fff;
  font-family: 'Poppins', sans-serif;
  color: #222;
  justify-content: space-between;
  align-items: center;
}

.progress-bar-container {
  width: 100%;
  height: 9px;
  background-color: #e5e7eb; /* Tailwind gray-200 */
  border-radius: 4px;
  margin-top: 8px;
  overflow: hidden;
}

.progress-bar-fill {
  height: 100%;
  background: linear-gradient(45deg, #003092, #176bb4, #f69513);
  background-size: 400% 400%;
  animation: superGradient 6s ease infinite;
  box-shadow: 0 8px 20px rgba(0, 0, 0, 0.15);
}

.progress-text {
  font-size: 12px;
  color: #555;
  margin-top: 4px;
}

/*Resourse Card Section*/
.Resources-card {
  flex-basis: 450px;
  height: 250px;
  font-family: 'Poppins', sans-serif;
  font-size: large;
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

.resources-header {
  margin-bottom: 1rem;
}

.resource-card-container {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  width: 100%; /* ✅ make it responsive to parent */
  max-width: 590px; /* ✅ optional limit */
  min-width: 300px;
}

.resource-card {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-top: 1rem;
  padding-bottom: 1rem;
  padding-left: 1rem;
  padding-right: 1rem;

  white-space: nowrap;
  overflow: hidden;
  border: 1px solid #ddd;
  border-radius: 8px;
  background-color: #fff;
  font-family: 'Poppins', sans-serif;
  color: #222;
}

.resource-title {
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  max-width: 60%;
  font-size: 16px;
}

.download-button {
  padding: 6px 12px;
  background: linear-gradient(45deg, #003092, #176bb4, #f69513);
  background-size: 400% 400%;
  animation: superGradient 6s ease infinite;
  color: #fff;
  font-size: 13px;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  text-decoration: none;
  transition: background-color 0.2s ease;
}

.download-button:hover {
  background: #fff;
  color: #003092;
}

.pdf-icon {
  width: 25px;
  height: 30px;
  margin-right: 8px;
  vertical-align: middle;
}

/*Clander Card Section*/
.calender-card {
  flex-basis: 210px;
  height: 250px;
  font-family: 'Poppins', sans-serif;
  font-size: large;
  display: flex;
  flex-direction: column;
  min-width: 0; /* allow shrinking */
  overflow: hidden;
}

.calendar-container {
  margin-top: -0.1rem;
  flex-grow: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
}

.calendar-wrapper {
  transform: scale(0.8);
  transform-origin: center;
  display: flex;
  justify-content: center;
  margin-top: -1.5rem;
}

::v-deep(.dp__main) {
  border-color: #ffffff !important; /* White border */
}

.hours_spent-card {
  flex-basis: 320px;
  height: 285px;
  font-family: 'Poppins', sans-serif;
  font-size: large;
}

/*Quote Card Section*/
.performences-card {
  flex-basis: 250px;
  height: 285px;
  font-family: 'Poppins', sans-serif;
  font-size: large;
  background: linear-gradient(-45deg, #003092, #176bb4, #f69513, #ff6b6b);
  background-size: 400% 400%;
  color: #ffffff;
  animation: superGradient 10s ease infinite;
  border-radius: 16px;
  box-shadow: 0 8px 20px rgba(0, 0, 0, 0.15);
}

@keyframes superGradient {
  0% {
    background-position: 0% 50%;
  }
  25% {
    background-position: 50% 100%;
  }
  50% {
    background-position: 100% 50%;
  }
  75% {
    background-position: 50% 0%;
  }
  100% {
    background-position: 0% 50%;
  }
}

.to_do_list-card {
  flex-basis: 320px;
  height: 285px;
  font-family: 'Poppins', sans-serif;
  font-size: large;
  display: flex;
  flex-direction: column;
  padding: 1rem;
  position: relative;
}

@property --angle {
  syntax: '<angle>';
  initial-value: 0deg;
  inherits: false;
}
.to_do_list-card::after,
.to_do_list-card::before {
  content: '';
  position: absolute;
  inset: 0; /* full size of card */
  margin: -3px; /* extend a little outside the card */
  background-image: conic-gradient(from var(--angle), #003aaf, #0b84ee, #f69513, #003092);
  z-index: -1;
  border-radius: 14px;
  animation: 5s spin linear infinite;
}

.to_do_list-card::before {
  filter: blur(1.5rem);
  opacity: 0.3;
}
@keyframes spin {
  from {
    --angle: 0deg;
  }
  to {
    --angle: 360deg;
  }
}

/*Notes Section*/
.Notes-card {
  flex-basis: 240px;
  height: 250px;
  font-family: 'Poppins', sans-serif;
  font-size: large;
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

.notes-header {
  margin-bottom: 1.5rem;
  font-weight: 600;
  font-size: 1.1rem;
}

.notes-card-container {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  width: 100%; /* ✅ make it responsive to parent */
  max-width: 590px; /* ✅ optional limit */
  min-width: 300px;
}

.notes-title {
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  max-width: 90%;
}

.notes-card {
  height: 30px;
  justify-content: space-between;
  align-items: center;
  padding-top: 1rem;
  padding-bottom: 1rem;
  padding-left: 1rem;
  padding-right: 1rem;
  text-overflow: ellipsis;
  white-space: nowrap;
  overflow: hidden;
  border: 1px solid #ddd;
  border-radius: 8px;
  background-color: #fff;
  font-family: 'Poppins', sans-serif;
  color: #222;
  justify-content: space-between;
  align-items: center;
}

.notes-content {
  display: flex;
  font-size: 0.85rem;
  color: #555;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

/*Pending Assignment*/
.pending_assignments-card {
  flex-basis: 240px;
  height: 250px;
  font-family: 'Poppins', sans-serif;
  font-size: large;
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

.assignments-header {
  margin-bottom: 1.5rem;
}

.assignments-card-container {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  width: 100%; /* ✅ make it responsive to parent */
  max-width: 590px; /* ✅ optional limit */
  min-width: 300px;
}

.assignment-card {
  text-overflow: ellipsis;
  padding-top: 1rem;
  padding-bottom: 1rem;
  padding-left: 1rem;
  padding-right: 1rem;
  text-overflow: ellipsis;
  white-space: nowrap;
  overflow: hidden;
  border: 1px solid #ddd;
  border-radius: 8px;
  background-color: #fff;
  font-family: 'Poppins', sans-serif;
  color: #222;
  justify-content: space-between;
  align-items: center;
  font-size: 1rem;
}

.assignment-title {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-weight: 500;
  font-size: 16px;
}

.status-badge {
  background: linear-gradient(45deg, #003092, #176bb4, #f69513);
  background-size: 400% 400%;
  animation: superGradient 6s ease infinite;
  color: #fff;
  padding: 6px 12px;
  font-size: 13px;
  font-weight: 600;
  border-radius: 12px;
  margin-left: 8px;
  white-space: nowrap;
}

/* ─── Animated Gradient Text for Card Titles ──────────────── */
.card span {
  font-weight: 700;
  font-size: 1.1rem;
  font-family: 'Poppins', sans-serif;
  background: linear-gradient(45deg, #003092, #176bb4, #f69513);
  background-size: 200% 200%;
  background-clip: text;
  -webkit-background-clip: text;
  color: transparent;
  -webkit-text-fill-color: transparent;
  animation: gradientMove 5s ease-in-out infinite;
}

/* ─── Layout shell ─────────────────────────────────────────── */
.dashboard {
  margin-top: 0.5rem;
  display: flex;
  flex-direction: column;
  min-height: 100vh;
  overflow-x: hidden; /* prevent scroll when sidebar slides */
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
  background: linear-gradient(45deg, #003092, #176bb4, #f69513); /* ← no space here */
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

.dashboard-tagline {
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

/* shift content when sidebar is open */
.sidebar-open .content {
  margin-left: 200px;
}

.sidebar-open .card-container {
  margin-left: 0;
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
/* Sidebar buttons */
.nav-btn {
  display: flex; /* icon + text side‑by‑side */
  align-items: center;
  gap: 0.4rem; /* space between icon & text */

  width: 100%;
  padding: 0.55rem 0.5rem;
  border-radius: 4px;
  text-decoration: none;
  transition:
    background 0.25s ease,
    color 0.25s ease;
}

/* hover / active (leave as you have them) */
.icon {
  width: 17px; /* tweak size as needed */
  height: 17px;
}
/* icon itself */
.nav-btn:hover .icon {
  filter: brightness(0) invert(1); /* turns any dark pixels white */
  transition: filter 0.25s ease;
}

.icon2 {
  width: 20px; /* tweak size as needed */
  height: 21px;
}
/* icon itself */
.nav-btn:hover .icon2 {
  filter: brightness(0) invert(1); /* turns any dark pixels white */
  transition: filter 0.25s ease;
}

.icon3 {
  width: 20px; /* tweak size as needed */
  height: 22px;
}
/* icon itself */
.nav-btn:hover .icon3 {
  filter: brightness(0) invert(1); /* turns any dark pixels white */
  transition: filter 0.25s ease;
}

.icon4 {
  width: 19px; /* tweak size as needed */
  height: 16px;
}
/* icon itself */
.nav-btn:hover .icon4 {
  filter: brightness(0) invert(1); /* turns any dark pixels white */
  transition: filter 0.25s ease;
}

.icon5 {
  width: 17px; /* tweak size as needed */
  height: 16px;
}
/* icon itself */
.nav-btn:hover .icon5 {
  filter: brightness(0) invert(1); /* turns any dark pixels white */
  transition: filter 0.25s ease;
}

.icon6 {
  width: 20px; /* tweak size as needed */
  height: 19px;
}
/* icon itself */
.nav-btn:hover .icon6 {
  filter: brightness(0) invert(1); /* turns any dark pixels white */
  transition: filter 0.25s ease;
}

.icon7 {
  width: 20px; /* tweak size as needed */
  height: 19px;
}
/* icon itself */
.nav-btn:hover .icon7 {
  filter: brightness(0) invert(1); /* turns any dark pixels white */
  transition: filter 0.25s ease;
}

.icon8 {
  width: 18px; /* tweak size as needed */
  height: 18px;
}
/* icon itself */
.nav-btn:hover .icon8 {
  filter: brightness(0) invert(1); /* turns any dark pixels white */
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
