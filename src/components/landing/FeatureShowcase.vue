<template>
  <section class="landing-section landing-showcase" aria-label="Explore the HMNS workspace">
    <div class="landing-container">
      <header class="landing-section-heading landing-reveal">
        <span class="landing-eyebrow">Made for your study flow</span>
        <h2>Small tools that make the big picture clearer</h2>
        <p>Keep academic details organized with simple, focused views.</p>
      </header>
      <div class="landing-showcase-list">
        <article class="landing-showcase-row landing-reveal">
          <div class="landing-showcase-copy">
            <span class="landing-showcase-index">01 / ASSIGNMENTS</span>
            <h3>Know what's due, and where it stands.</h3>
            <p>
              Filter coursework by status, find an assignment fast, and sort deadlines so the next
              step is easy to spot.
            </p>
            <ul>
              <li><Check :size="15" /> Pending, submitted, and graded statuses</li>
              <li><Check :size="15" /> Search and course filters</li>
            </ul>
          </div>
          <div class="landing-showcase-demo">
            <div class="landing-demo-top">
              <strong>Assignments</strong><span class="ui-badge ui-badge--accent">3 total</span>
            </div>
            <div class="landing-demo-filters">
              <span class="is-selected">All</span><span>Pending</span><span>Submitted</span
              ><span>Graded</span>
            </div>
            <div v-for="row in assignmentRows" :key="row.title" class="landing-demo-row">
              <span class="landing-demo-file"><ClipboardList :size="16" /></span
              ><span class="landing-demo-row__copy"
                ><strong>{{ row.title }}</strong
                ><small>{{ row.course }} · {{ row.date }}</small></span
              ><span :class="['ui-badge', `ui-badge--${row.tone}`]">{{ row.status }}</span>
            </div>
          </div>
        </article>
        <article class="landing-showcase-row landing-showcase-row--reverse landing-reveal">
          <div class="landing-showcase-copy">
            <span class="landing-showcase-index">02 / SCHEDULE</span>
            <h3>A clear view of what your day holds.</h3>
            <p>
              Switch between days, see event times and details, and keep class sessions alongside
              personal plans.
            </p>
            <ul>
              <li><Check :size="15" /> Navigate by day or jump to today</li>
              <li><Check :size="15" /> Link events to a course</li>
            </ul>
          </div>
          <div class="landing-showcase-demo landing-demo-agenda">
            <div class="landing-demo-top">
              <div><strong>Day agenda</strong><small>Wednesday, November 12</small></div>
              <span class="landing-demo-today">‹ &nbsp; Today &nbsp; ›</span>
            </div>
            <div class="landing-demo-week">
              <span>TUE<small>11</small></span
              ><span class="is-selected">WED<small>12</small></span
              ><span>THU<small>13</small></span
              ><span>FRI<small>14</small></span
              ><span>SAT<small>15</small></span>
            </div>
            <div class="landing-agenda-event">
              <i /><span
                ><strong>Biology lecture</strong><small>Introduction to Biology</small></span
              ><time>9:00 AM</time>
            </div>
            <div class="landing-agenda-event">
              <i class="is-gold" /><span
                ><strong>Study group</strong><small>Personal event</small></span
              ><time>1:30 PM</time>
            </div>
            <div class="landing-agenda-event">
              <i class="is-violet" /><span
                ><strong>Lab session</strong><small>Cell Biology</small></span
              ><time>3:00 PM</time>
            </div>
          </div>
        </article>
        <article class="landing-showcase-row landing-reveal">
          <div class="landing-showcase-copy">
            <span class="landing-showcase-index">03 / COURSES</span>
            <h3>See how far you've come.</h3>
            <p>
              Keep instructor, category, course status, and a simple progress view together for each
              class.
            </p>
            <ul>
              <li><Check :size="15" /> Track active, completed, or archived courses</li>
              <li><Check :size="15" /> Progress at a glance</li>
            </ul>
          </div>
          <div class="landing-showcase-demo landing-demo-courses">
            <div class="landing-demo-top">
              <strong>Your courses</strong><span class="landing-demo-link">View all →</span>
            </div>
            <div v-for="course in courses" :key="course.name" class="landing-demo-course">
              <span class="landing-course-icon"><BookOpen :size="17" /></span>
              <div class="landing-demo-course__details">
                <div>
                  <strong>{{ course.name }}</strong
                  ><small>{{ course.instructor }}</small>
                </div>
                <strong>{{ course.progress }}%</strong>
                <div class="landing-progress">
                  <span :style="{ width: `${course.progress}%` }" />
                </div>
              </div>
            </div>
          </div>
        </article>
        <article class="landing-showcase-row landing-showcase-row--reverse landing-reveal">
          <div class="landing-showcase-copy">
            <span class="landing-showcase-index">04 / PDF RESOURCES</span>
            <h3>Your study materials, one click away.</h3>
            <p>
              Drop in a PDF, then preview or download it from your resource list whenever you need
              it.
            </p>
            <ul>
              <li><Check :size="15" /> Drag-and-drop or browse to upload</li>
              <li><Check :size="15" /> Search by file name</li>
            </ul>
          </div>
          <div class="landing-showcase-demo landing-demo-upload">
            <div class="landing-upload-zone">
              <span><Upload :size="20" /></span><strong>Drop a PDF here to upload</strong
              ><small>or browse files from your device</small
              ><span class="landing-upload-button">Browse files</span>
            </div>
            <div class="landing-upload-file">
              <span class="landing-pdf-icon">PDF</span
              ><span
                ><strong>biology-study-guide.pdf</strong><small>2.4 MB · Added today</small></span
              ><MoreHorizontal :size="18" />
            </div>
          </div>
        </article>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { BookOpen, Check, ClipboardList, MoreHorizontal, Upload } from '@lucide/vue'

const assignmentRows = [
  {
    title: 'Research essay',
    course: 'Biology',
    date: 'Due Nov 14',
    status: 'Pending',
    tone: 'warning',
  },
  {
    title: 'Lab report 03',
    course: 'Chemistry',
    date: 'Due Nov 18',
    status: 'Submitted',
    tone: 'accent',
  },
  {
    title: 'Reading response',
    course: 'History',
    date: 'Due Nov 20',
    status: 'Graded',
    tone: 'success',
  },
]
const courses = [
  { name: 'Introduction to Biology', instructor: 'Dr. Taylor', progress: 68 },
  { name: 'World History', instructor: 'Prof. Morgan', progress: 42 },
]
</script>
