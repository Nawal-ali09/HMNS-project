<!-- src/components/Dashboard.vue -->
<template>
  <AppShell>
    <main class="dashboard-page">
      <AppPageHeader
        class="dashboard-greeting"
        :title="greeting"
        subtitle="Small steps today add up to big progress."
      >
        <template #actions>
          <span class="dashboard-date">{{ formattedToday }}</span>
        </template>
      </AppPageHeader>

      <section class="dashboard-up-next" aria-labelledby="up-next-title">
        <div>
          <div class="dashboard-up-next__label">
            <label :size="16" aria-hidden="true"> Up next </label>
          </div>
          <template v-if="nextAssignment">
            <h2 id="up-next-title">{{ nextAssignment.title }}</h2>
            <div class="dashboard-up-next__meta">
              <span><BookOpen :size="15" aria-hidden="true" /> {{ nextAssignment.course }}</span>
              <StatusBadge :tone="dueTone(nextAssignment.dueDate)">{{
                dueDescription(nextAssignment.dueDate)
              }}</StatusBadge>
              <span>{{ formatDueDate(nextAssignment.dueDate) }}</span>
            </div>
          </template>
          <AppEmptyState
            v-else
            title="You're all caught up"
            description="Add an assignment when your next deadline comes in."
          >
            <template #icon><Check :size="22" /></template>
            <template #action>
              <RouterLink class="ui-button ui-button--secondary" to="/assignments"
                >View assignments</RouterLink
              >
            </template>
          </AppEmptyState>
        </div>
        <div v-if="nextAssignment" class="dashboard-up-next__actions">
          <AppButton variant="secondary" @click="markAssignmentSubmitted(nextAssignment.id)">
            <Check :size="17" aria-hidden="true" /> Mark submitted
          </AppButton>
          <RouterLink class="ui-button ui-button--primary" to="/assignments">
            Open assignments <ArrowRight :size="17" aria-hidden="true" />
          </RouterLink>
        </div>
      </section>

      <div class="dashboard-layout">
        <div class="dashboard-main-column">
          <AppCard class="dashboard-card">
            <header class="dashboard-card__header">
              <div>
                <h2>Tasks</h2>
                <p>A short list to keep you moving.</p>
              </div>
              <AppButton variant="ghost" @click="showToDoModal = true">View all</AppButton>
            </header>

            <form class="dashboard-task-form" @submit.prevent="addTask">
              <AppInput
                id="dashboard-new-task"
                v-model="newTask"
                placeholder="Add a task…"
                aria-label="New task"
                autocomplete="off"
              />
              <AppButton type="submit" :disabled="!newTask.trim()" aria-label="Add task">
                <Plus :size="18" aria-hidden="true" /> <span>Add task</span>
              </AppButton>
            </form>

            <div
              v-if="tasks.length"
              class="dashboard-task-preview"
              role="list"
              aria-label="Recent tasks"
            >
              <div
                v-for="task in tasks.slice(0, 4)"
                :key="task.id"
                class="dashboard-task-item"
                role="listitem"
              >
                <input
                  class="dashboard-task-checkbox"
                  type="checkbox"
                  :checked="task.done"
                  :aria-label="task.done ? 'Mark task as not done' : 'Mark task as done'"
                  @change="toggleTask(task.id)"
                />
                <div class="dashboard-task-item__copy">
                  <span :class="['dashboard-task-item__title', { 'is-done': task.done }]">{{
                    task.text
                  }}</span>
                  <span class="dashboard-task-item__meta"
                    >Added {{ formatDate(task.createdAt) }}</span
                  >
                </div>
              </div>
            </div>
            <AppEmptyState
              v-else
              title="Start with one small task"
              description="Add a task above and it will be ready whenever you are."
            >
              <template #icon><ListChecks :size="22" /></template>
            </AppEmptyState>
          </AppCard>

          <AppCard class="dashboard-card">
            <header class="dashboard-card__header">
              <div>
                <h2>Upcoming assignments</h2>
                <p>{{ assignments.length }} pending</p>
              </div>
              <RouterLink class="dashboard-card__link" to="/assignments">
                All assignments <ArrowRight :size="15" aria-hidden="true" />
              </RouterLink>
            </header>

            <div v-if="weekAssignments.length" class="dashboard-assignment-list" role="list">
              <div
                v-for="assignment in weekAssignments"
                :key="assignment.id"
                :class="[
                  'dashboard-assignment-item',
                  {
                    'dashboard-assignment-item--overdue': daysUntilDue(assignment.dueDate) < 0,
                    'dashboard-assignment-item--soon':
                      daysUntilDue(assignment.dueDate) >= 0 &&
                      daysUntilDue(assignment.dueDate) <= 3,
                  },
                ]"
                role="listitem"
              >
                <div class="dashboard-assignment-item__copy">
                  <span class="dashboard-assignment-item__title">{{ assignment.title }}</span>
                  <span class="dashboard-assignment-item__meta"
                    >{{ assignment.course }} · {{ formatDueDate(assignment.dueDate) }}</span
                  >
                </div>
                <StatusBadge :tone="dueTone(assignment.dueDate)">{{
                  dueDescription(assignment.dueDate)
                }}</StatusBadge>
              </div>
            </div>
            <AppEmptyState
              v-else
              title="You're all caught up"
              description="No pending assignments right now. Nice work."
            >
              <template #icon><Check :size="22" /></template>
              <template #action>
                <RouterLink class="ui-button ui-button--secondary" to="/assignments"
                  >Browse assignments</RouterLink
                >
              </template>
            </AppEmptyState>
          </AppCard>
        </div>

        <aside class="dashboard-side-column" aria-label="Study overview">
          <AppCard class="dashboard-card">
            <header class="dashboard-card__header">
              <div>
                <h2>Study time</h2>
                <p>Hours tracked this week</p>
              </div>
              <Clock3 :size="18" aria-hidden="true" />
            </header>
            <div class="dashboard-chart">
              <Bar :data="chartData" :options="chartOptions" />
            </div>
          </AppCard>

          <AppCard class="dashboard-card">
            <header class="dashboard-card__header">
              <div>
                <h2>This week</h2>
                <p>A quick look at your calendar.</p>
              </div>
              <RouterLink class="dashboard-card__link" to="/schedule" aria-label="Open schedule">
                <CalendarDays :size="17" aria-hidden="true" />
              </RouterLink>
            </header>
            <div class="dashboard-calendar"><CustomCalendar /></div>
          </AppCard>
        </aside>
      </div>

      <div class="dashboard-detail-grid">
        <AppCard class="dashboard-card">
          <header class="dashboard-card__header">
            <div>
              <h2>Your courses</h2>
              <p>Your active classes, all together.</p>
            </div>
            <RouterLink class="dashboard-card__link" to="/courses"
              >View all courses <ArrowRight :size="15" aria-hidden="true"
            /></RouterLink>
          </header>
          <div v-if="activeCourses.length" class="dashboard-course-list">
            <RouterLink
              v-for="course in activeCourses"
              :key="course.id"
              class="dashboard-course-item dashboard-course-item--link"
              :to="{ path: '/courses', query: { course: String(course.id) } }"
              :aria-label="`Open ${course.title}, taught by ${course.instructor}`"
            >
              <span
                :class="[
                  'dashboard-course-initial',
                  `course-color--${course.color || courseCategoryTone(course.category)}`,
                ]"
                aria-hidden="true"
                >{{ course.emoji || courseInitial(course.title) }}</span
              >
              <span class="dashboard-course-item__copy">
                <strong class="dashboard-course-item__title">{{
                  truncateTitle(course.title)
                }}</strong>
                <span class="dashboard-course-item__meta">{{ course.instructor }}</span>
              </span>
              <StatusBadge :tone="courseStatusTone(course.status)">
                {{ course.status[0].toUpperCase() + course.status.slice(1) }}
              </StatusBadge>
            </RouterLink>
          </div>
          <AppEmptyState
            v-else
            title="No courses yet"
            description="Add a course to keep your current classes in one place."
          >
            <template #icon><BookOpen :size="22" /></template>
            <template #action
              ><RouterLink
                class="ui-button ui-button--secondary"
                :to="{ path: '/courses', query: { create: '1' } }"
                >Add a course</RouterLink
              ></template
            >
          </AppEmptyState>
        </AppCard>

        <AppCard class="dashboard-card">
          <header class="dashboard-card__header">
            <h2>Recent notes</h2>
            <RouterLink class="dashboard-card__link" to="/notes"
              >View all notes <ArrowRight :size="15" aria-hidden="true"
            /></RouterLink>
          </header>
          <div v-if="recentNotes.length" class="dashboard-note-list">
            <RouterLink
              v-for="note in recentNotes"
              :key="note.id"
              class="dashboard-note-item"
              :to="{ path: '/notes', query: { note: String(note.id) } }"
            >
              <span class="dashboard-note-icon"><FileText :size="17" aria-hidden="true" /></span>
              <span class="dashboard-note-item__copy">
                <strong class="dashboard-note-item__title">{{ truncateTitle(note.title) }}</strong>
                <span class="dashboard-note-item__meta">{{ truncateContent(note.content) }}</span>
                <span
                  v-if="courseForNote(note)"
                  class="dashboard-note-course"
                  :class="`course-color--${courseForNote(note)?.color || 'accent'}`"
                >
                  <span aria-hidden="true">{{ courseForNote(note)?.emoji || '📚' }}</span>
                  {{ courseForNote(note)?.title }}
                </span>
              </span>
            </RouterLink>
          </div>
          <AppEmptyState
            v-else
            title="No notes yet"
            description="Save a thought or reminder for later."
          >
            <template #icon><FileText :size="22" /></template>
            <template #action
              ><RouterLink
                class="ui-button ui-button--secondary"
                :to="{ path: '/notes', query: { create: '1' } }"
                >Write a note</RouterLink
              ></template
            >
          </AppEmptyState>
        </AppCard>

        <AppCard class="dashboard-card">
          <header class="dashboard-card__header">
            <h2>Resources</h2>
            <RouterLink class="dashboard-card__link" to="/resources"
              >View all resources <ArrowRight :size="15" aria-hidden="true"
            /></RouterLink>
          </header>
          <div v-if="resources.length" class="dashboard-resource-list">
            <RouterLink
              v-for="resource in recentResources"
              :key="resource.id"
              class="dashboard-resource-item dashboard-resource-link"
              :to="{ path: '/resources', query: { file: String(resource.id) } }"
            >
              <span class="dashboard-resource-icon"
                ><FolderOpen :size="17" aria-hidden="true"
              /></span>
              <span class="dashboard-resource-item__copy">
                <strong class="dashboard-resource-item__title">{{
                  truncateTitle(resource.name)
                }}</strong>
                <span class="dashboard-resource-item__meta">
                  <StatusBadge
                    v-if="courseForResource(resource)"
                    :label="courseForResource(resource)?.title"
                    :tone="resourceCourseTone(resource)"
                  />
                  <span v-else>Unassigned</span>
                  · {{ formatResourceSize(resource.size ?? 0) }}
                </span>
              </span>
              <ArrowRight :size="16" aria-hidden="true" />
            </RouterLink>
          </div>
          <AppEmptyState
            v-else
            title="No resources yet"
            description="Your PDFs will be ready to find here."
          >
            <template #icon><FolderOpen :size="22" /></template>
            <template #action
              ><RouterLink
                class="ui-button ui-button--secondary"
                :to="{ path: '/resources', query: { upload: '1' } }"
                >Upload a PDF</RouterLink
              ></template
            >
          </AppEmptyState>
        </AppCard>
      </div>

      <div
        v-if="showToDoModal"
        class="dashboard-modal-backdrop"
        @click.self="showToDoModal = false"
        @keydown.esc="showToDoModal = false"
      >
        <section
          class="dashboard-task-dialog"
          role="dialog"
          aria-modal="true"
          aria-labelledby="task-dialog-title"
        >
          <header class="dashboard-card__header">
            <div>
              <h2 id="task-dialog-title">Your tasks</h2>
              <p>Keep the next small step visible.</p>
            </div>
            <AppButton
              variant="ghost"
              icon-only
              aria-label="Close task list"
              @click="showToDoModal = false"
            >
              <span aria-hidden="true">×</span>
            </AppButton>
          </header>
          <ul v-if="tasks.length" class="dashboard-task-dialog__list">
            <li
              v-for="task in tasks"
              :key="task.id"
              :class="['dashboard-task-dialog__item', { 'is-done': task.done }]"
            >
              <label>
                <input type="checkbox" :checked="task.done" @change="toggleTask(task.id)" />
                <span>{{ task.text }}</span>
              </label>
              <span class="dashboard-task-dialog__date">{{ formatDate(task.createdAt) }}</span>
              <AppButton
                variant="ghost"
                icon-only
                aria-label="Delete task"
                class="dashboard-task-dialog__delete"
                @click="deleteTask(task.id)"
              >
                <Trash2 :size="17" aria-hidden="true" />
              </AppButton>
            </li>
          </ul>
          <AppEmptyState
            v-else
            title="Nothing here yet"
            description="Add a task above to get started."
          >
            <template #icon><ListChecks :size="22" /></template>
          </AppEmptyState>
          <footer class="dashboard-task-dialog__footer">
            <AppButton variant="secondary" @click="showToDoModal = false">Done</AppButton>
          </footer>
        </section>
      </div>
    </main>
  </AppShell>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, onUnmounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import {
  ArrowRight,
  BookOpen,
  CalendarDays,
  Check,
  Clock3,
  FileText,
  FolderOpen,
  ListChecks,
  Plus,
  Trash2,
} from '@lucide/vue'
import type { ChartOptions } from 'chart.js'
import AppShell from '@/components/AppShell.vue'
import CustomCalendar from '@/components/CustomCalendar.vue'
import AppButton from '@/components/ui/AppButton.vue'
import AppCard from '@/components/ui/AppCard.vue'
import AppEmptyState from '@/components/ui/EmptyState.vue'
import AppInput from '@/components/ui/AppInput.vue'
import AppPageHeader from '@/components/ui/AppPageHeader.vue'
import StatusBadge from '@/components/ui/StatusBadge.vue'
import {
  localData,
  type Course,
  type CourseColor,
  type CourseStatus,
  type Note,
  type Resource,
} from '@/services/localData'

const route = useRoute()
const router = useRouter()

// Hour Spent Section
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

const chartData = computed(() => {
  const labels = Object.keys(dailyTimeSpent.value).slice(-7) // last 7 days
  const data = labels.map((date) => +(dailyTimeSpent.value[date] / 3600).toFixed(2)) // minutes

  return {
    labels,
    datasets: [
      {
        label: 'Time Spent (hrs)',
        data,
        backgroundColor: getComputedStyle(document.documentElement)
          .getPropertyValue('--color-accent')
          .trim(),
        borderRadius: 6,
      },
    ],
  }
})

const chartOptions = computed<ChartOptions<'bar'>>(() => {
  const muted = getComputedStyle(document.documentElement)
    .getPropertyValue('--color-text-muted')
    .trim()
  const border = getComputedStyle(document.documentElement)
    .getPropertyValue('--color-border')
    .trim()

  return {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        callbacks: {
          label: (context) => `${Number(context.raw).toFixed(1)} hours`,
        },
      },
    },
    scales: {
      x: { grid: { display: false }, ticks: { color: muted } },
      y: { beginAtZero: true, grid: { color: border }, ticks: { color: muted } },
    },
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

const showToDoModal = ref(false)
const newTask = ref('')

interface Task {
  id: number
  text: string
  done: boolean
  createdAt: string
}

const tasks = ref<Task[]>([])

async function fetchTasks() {
  try {
    tasks.value = localData.tasks.list()
  } catch (err) {
    console.error('Error fetching tasks:', err)
  }
}

async function addTask() {
  const trimmed = newTask.value.trim()
  if (!trimmed) return

  try {
    localData.tasks.add(trimmed)
    newTask.value = ''
    await fetchTasks()
  } catch (err) {
    console.error('Error adding task:', err)
  }
}

async function toggleTask(id: number) {
  const task = tasks.value.find((t) => t.id === id)
  if (!task) return

  try {
    localData.tasks.update(task.id, !task.done)
    await fetchTasks()
  } catch (err) {
    console.error('Error toggling task:', err)
  }
}

async function deleteTask(id: number) {
  if (!confirm('Delete this task?')) return

  try {
    localData.tasks.delete(id)
    await fetchTasks()
  } catch (err) {
    console.error('Error deleting task:', err)
  }
}

function formatDate(dateStr: string): string {
  const date = new Date(dateStr)
  return date.toLocaleString(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
  })
}

const today = new Date()
const greeting = computed(() => {
  const hour = today.getHours()
  if (hour < 12) return 'Good morning'
  if (hour < 18) return 'Good afternoon'
  return 'Good evening'
})

const formattedToday = new Intl.DateTimeFormat(undefined, {
  weekday: 'long',
  month: 'long',
  day: 'numeric',
}).format(today)

const courses = ref<Course[]>([])
const activeCourses = computed(() =>
  courses.value.filter((course) => course.status === 'active').slice(0, 4),
)
const resources = ref<Resource[]>([])
const recentResources = computed(() =>
  [...resources.value]
    .sort((a, b) => {
      const aDate = Math.max(resourceTimestamp(a.lastOpenedAt), resourceTimestamp(a.uploadedAt))
      const bDate = Math.max(resourceTimestamp(b.lastOpenedAt), resourceTimestamp(b.uploadedAt))
      return bDate - aDate
    })
    .slice(0, 3),
)
const notes = ref<Note[]>([])
const recentNotes = computed(() =>
  [...notes.value]
    .sort(
      (a, b) =>
        Date.parse(b.updatedAt ?? b.createdAt ?? '') - Date.parse(a.updatedAt ?? a.createdAt ?? ''),
    )
    .slice(0, 3),
)
interface Assignment {
  id: number
  title: string
  course: string
  dueDate: string
  status: string
}
const assignments = ref<Assignment[]>([])

onMounted(() => {
  fetchTasks()
  try {
    courses.value = localData.courses.list()
  } catch (error) {
    console.error('Error fetching courses:', error)
  }
  try {
    resources.value = localData.resources.list()
  } catch (error) {
    console.error('Error fetching resources:', error)
  }
  try {
    notes.value = localData.notes.list()
  } catch (err) {
    console.error('Failed to fetch notes:', err)
  }
  try {
    fetchAssignments()
  } catch (err) {
    console.error('Failed to fetch assignments:', err)
  }
})

const nextAssignment = computed(() => assignments.value[0] ?? null)
const weekAssignments = computed(() => assignments.value.slice(0, 5))

function courseForNote(note: Note) {
  return courses.value.find((course) => course.id === note.courseId) ?? null
}

function courseForResource(resource: Resource) {
  return courses.value.find((course) => course.id === resource.courseId) ?? null
}

function resourceTimestamp(value?: string) {
  const parsed = Date.parse(value ?? '')
  return Number.isFinite(parsed) ? parsed : 0
}

function resourceCourseTone(resource: Resource) {
  const color = courseForResource(resource)?.color
  const tones: Partial<Record<CourseColor, 'info' | 'success' | 'warning' | 'danger' | 'neutral'>> =
    {
      info: 'info',
      success: 'success',
      warning: 'warning',
      danger: 'danger',
      neutral: 'neutral',
    } as const
  return color ? (tones[color] ?? 'accent') : 'accent'
}

function formatResourceSize(bytes: number) {
  return bytes < 1024 ** 2
    ? `${(bytes / 1024).toFixed(0)} KB`
    : `${(bytes / 1024 ** 2).toFixed(1)} MB`
}

function courseInitial(title: string) {
  return title.trim().charAt(0).toLocaleUpperCase() || '?'
}

const courseCategoryTones = [
  'accent',
  'info',
  'success',
  'warning',
  'danger',
  'warm',
  'neutral',
  'blue',
] as const

function courseCategoryTone(category: string) {
  let hash = 0
  for (const character of category.trim().toLowerCase()) {
    hash = (hash * 31 + character.charCodeAt(0)) >>> 0
  }
  return courseCategoryTones[hash % courseCategoryTones.length]
}

function courseStatusTone(status: CourseStatus): 'accent' | 'success' | 'neutral' {
  if (status === 'completed') return 'success'
  if (status === 'archived') return 'neutral'
  return 'accent'
}

const daysUntilDue = (dueDate: string) => {
  if (!dueDate) return Number.NaN
  const due = new Date(`${dueDate.split('T')[0]}T00:00:00`)
  const startOfToday = new Date()
  startOfToday.setHours(0, 0, 0, 0)
  due.setHours(0, 0, 0, 0)
  return Math.round((due.getTime() - startOfToday.getTime()) / 86_400_000)
}

const dueDescription = (dueDate: string) => {
  const days = daysUntilDue(dueDate)
  if (Number.isNaN(days)) return 'Due date not set'
  if (days < 0) return `Overdue by ${Math.abs(days)} ${Math.abs(days) === 1 ? 'day' : 'days'}`
  if (days === 0) return 'Due today'
  if (days === 1) return 'Due tomorrow'
  return `Due in ${days} days`
}

const dueTone = (dueDate: string): 'danger' | 'warning' | 'accent' => {
  const days = daysUntilDue(dueDate)
  if (days < 0) return 'danger'
  if (days <= 3) return 'warning'
  return 'accent'
}

function formatDueDate(dueDate: string) {
  if (!dueDate) return 'No date'
  return new Date(`${dueDate.split('T')[0]}T00:00:00`).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
}

function truncateTitle(title: string, maxLength = 48) {
  return title.length > maxLength ? `${title.slice(0, maxLength).trim()}…` : title
}

function truncateContent(content: string, maxLength = 96) {
  return content.length > maxLength ? `${content.slice(0, maxLength).trim()}…` : content
}

function fetchAssignments() {
  assignments.value = localData.assignments
    .list()
    .filter((assignment) => assignment.status.toLowerCase() === 'pending')
}

async function markAssignmentSubmitted(id: number) {
  const assignment = assignments.value.find((item) => item.id === id)
  if (!assignment) return

  try {
    localData.assignments.update(id, { ...assignment, status: 'Submitted' })
    fetchAssignments()
  } catch (err) {
    console.error('Error updating assignment:', err)
  }
}

watch(
  () => route.query.create,
  (shouldCreate) => {
    if (shouldCreate) {
      showToDoModal.value = true
      router.replace({ path: route.path, query: {} })
    }
  },
  { immediate: true },
)
</script>
