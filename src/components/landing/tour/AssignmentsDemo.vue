<template>
  <div class="tour-assignments-demo">
    <header class="tour-board-heading">
      <div>
        <small>ASSIGNMENTS</small>
        <h3>Coursework board</h3>
      </div>
      <StatusBadge tone="accent">{{ allAssignments.length }} items</StatusBadge>
    </header>
    <form class="tour-quick-add" @submit.prevent="addAssignment">
      <label class="visually-hidden" for="tour-assignment-input">Quick-add assignment</label>
      <input
        id="tour-assignment-input"
        v-model="draft"
        type="text"
        placeholder="Try “Read chapter tomorrow”"
      />
      <AppButton type="submit" :disabled="!draft.trim()"><Plus :size="15" /> Add</AppButton>
    </form>
    <div class="tour-board">
      <section
        v-for="column in columns"
        :key="column.status"
        class="tour-board-column"
        @dragover.prevent
        @drop="dropOn(column.status)"
      >
        <header>
          <span>{{ column.status }}</span
          ><small>{{ itemsFor(column.status).length }}</small>
        </header>
        <article
          v-for="item in itemsFor(column.status)"
          :key="item.id"
          class="tour-board-card"
          :draggable="!narrowViewport"
          @dragstart="draggedId = item.id"
          @dragend="draggedId = null"
        >
          <strong>{{ item.title }}</strong>
          <small>{{ item.course }} · {{ item.due }}</small>
          <div class="tour-board-card__footer">
            <StatusBadge
              :tone="
                item.status === 'Graded'
                  ? 'success'
                  : item.status === 'Submitted'
                    ? 'info'
                    : 'warning'
              "
            >
              {{ item.status }}
            </StatusBadge>
            <label>
              <span class="visually-hidden">Move {{ item.title }} to</span>
              <select :value="item.status" @change="changeStatus(item.id, $event)">
                <option v-for="status in statusOptions" :key="status">{{ status }}</option>
              </select>
            </label>
          </div>
        </article>
        <p v-if="!itemsFor(column.status).length" class="tour-board-empty">Drop an item here</p>
      </section>
    </div>
    <p class="visually-hidden" aria-live="polite">{{ announcement }}</p>
  </div>
</template>

<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { Plus } from '@lucide/vue'
import AppButton from '@/components/ui/AppButton.vue'
import StatusBadge from '@/components/ui/StatusBadge.vue'
import { demoAssignments } from '@/components/landing/demoData'

type DemoStatus = 'Pending' | 'Submitted' | 'Graded'
const statusOptions: DemoStatus[] = ['Pending', 'Submitted', 'Graded']
const columns: { status: DemoStatus }[] = statusOptions.map((status) => ({ status }))
const allAssignments = ref(demoAssignments.map((item) => ({ ...item })))
const draft = ref('')
const draggedId = ref<string | null>(null)
const announcement = ref('')
const narrowViewport = ref(false)
const itemsFor = (status: DemoStatus) =>
  allAssignments.value.filter((item) => item.status === status)
let viewportQuery: MediaQueryList | undefined

function updateViewport() {
  narrowViewport.value = viewportQuery?.matches ?? false
}

function addAssignment() {
  const title = draft.value.trim()
  if (!title) return
  const due = /\btomorrow\b/i.test(title) ? 'Tomorrow' : 'No date'
  const cleanTitle = title.replace(/\btomorrow\b/i, '').trim() || 'New assignment'
  allAssignments.value.unshift({
    id: `new-${Date.now()}`,
    title: cleanTitle,
    course: 'Cell Biology',
    due,
    status: 'Pending',
  })
  announcement.value = `${cleanTitle} added, due ${due.toLowerCase()}.`
  draft.value = ''
}
function dropOn(status: DemoStatus) {
  if (!draggedId.value) return
  const item = allAssignments.value.find((assignment) => assignment.id === draggedId.value)
  if (item) {
    item.status = status
    announcement.value = `${item.title} moved to ${status}.`
  }
  draggedId.value = null
}
function changeStatus(id: string, event: Event) {
  const item = allAssignments.value.find((assignment) => assignment.id === id)
  if (!item) return
  const status = (event.target as HTMLSelectElement).value as DemoStatus
  item.status = status
  announcement.value = `${item.title} moved to ${status}.`
}

onMounted(() => {
  viewportQuery = window.matchMedia('(max-width: 600px)')
  updateViewport()
  viewportQuery.addEventListener('change', updateViewport)
})
onBeforeUnmount(() => viewportQuery?.removeEventListener('change', updateViewport))
</script>
