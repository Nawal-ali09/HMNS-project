<template>
  <div class="tour-course-demo">
    <aside class="tour-course-list" aria-label="Sample courses">
      <strong>Courses</strong>
      <button
        v-for="course in demoCourses"
        :key="course.id"
        type="button"
        :class="{ 'is-active': selectedCourse.id === course.id }"
        @click="selectedCourse = course"
      >
        <span>{{ course.emoji }}</span>
        <span>{{ course.title }}</span>
      </button>
    </aside>
    <section class="tour-course-workspace" :aria-label="`${selectedCourse.title} course`">
      <header class="tour-course-title">
        <span class="tour-course-emoji">{{ selectedCourse.emoji }}</span>
        <div>
          <h3>{{ selectedCourse.title }}</h3>
          <small>{{ selectedCourse.instructor }}</small>
        </div>
      </header>
      <div class="tour-course-tabs" role="tablist" aria-label="Course sections">
        <button
          v-for="tab in courseTabs"
          :key="tab"
          type="button"
          role="tab"
          :aria-selected="activeTab === tab"
          @click="activeTab = tab"
        >
          {{ tab }}
        </button>
      </div>
      <div class="tour-course-panel" role="tabpanel">
        <template v-if="activeTab === 'Overview'">
          <div class="tour-course-overview">
            <StatusBadge tone="accent">Active course</StatusBadge>
            <h4>A clear home for class work.</h4>
            <p>Meetings, upcoming deadlines, notes, and PDFs stay connected to this course.</p>
            <span class="tour-course-meeting"><CalendarDays :size="15" /> Mon & Wed · 9:00 AM</span>
          </div>
        </template>
        <template v-else-if="activeTab === 'Assignments'">
          <div
            v-for="item in demoAssignments.filter(
              (assignment) => assignment.course === selectedCourse.title,
            )"
            :key="item.id"
            class="tour-course-line"
          >
            <ClipboardList :size="16" /><span>{{ item.title }}</span
            ><small>{{ item.due }}</small>
          </div>
          <p
            v-if="!demoAssignments.some((item) => item.course === selectedCourse.title)"
            class="tour-course-empty"
          >
            No sample assignments for this course.
          </p>
        </template>
        <template v-else-if="activeTab === 'Notes'">
          <div v-for="note in demoNotes.slice(0, 2)" :key="note.id" class="tour-course-line">
            <FileText :size="16" /><span>{{ note.title }}</span
            ><small>Note</small>
          </div>
        </template>
        <template v-else-if="activeTab === 'Resources'">
          <div v-for="file in demoResources.slice(0, 2)" :key="file.id" class="tour-course-line">
            <FileDown :size="16" /><span>{{ file.name }}</span
            ><small>{{ file.size }}</small>
          </div>
        </template>
        <template v-else>
          <div class="tour-course-week">
            <span v-for="day in ['Mon', 'Tue', 'Wed', 'Thu', 'Fri']" :key="day">{{ day }}</span>
            <i /><i /><i /><i />
          </div>
          <p class="tour-course-empty">Two class meetings and one study block this week.</p>
        </template>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { CalendarDays, ClipboardList, FileDown, FileText } from '@lucide/vue'
import StatusBadge from '@/components/ui/StatusBadge.vue'
import {
  demoAssignments,
  demoCourses,
  demoNotes,
  demoResources,
} from '@/components/landing/demoData'

const selectedCourse = ref(demoCourses[0])
const courseTabs = ['Overview', 'Assignments', 'Notes', 'Resources', 'Week'] as const
const activeTab = ref<(typeof courseTabs)[number]>('Overview')
</script>
