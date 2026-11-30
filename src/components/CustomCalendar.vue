<template>
  <div class="custom-calendar">
    <div class="calendar-header">
      <span>{{ monthYear }}</span>
    </div>
    <div class="calendar-grid">
      <div class="day-name" v-for="day in weekDays" :key="day">{{ day }}</div>
      <div class="day" v-for="(blank, index) in blanks" :key="'blank-' + index"></div>
      <div class="day" v-for="day in daysInMonth" :key="day" :class="{ today: isToday(day) }">
        {{ day }}
      </div>
    </div>
  </div>
</template>

<script lang="ts" setup>
const today = new Date()
const currentYear = today.getFullYear()
const currentMonth = today.getMonth()

const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate()
const firstDay = new Date(currentYear, currentMonth, 1).getDay()

const weekDays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

const blanks = Array.from({ length: firstDay })
const monthYear = today.toLocaleString('default', {
  month: 'long',
  year: 'numeric',
})

function isToday(day: number) {
  return (
    day === today.getDate() &&
    currentMonth === today.getMonth() &&
    currentYear === today.getFullYear()
  )
}
</script>

<style scoped>
.custom-calendar {
  width: 100%;
  background-color: var(--color-surface);
  color: var(--color-text);
  padding: 12px;
  border-radius: 10px;
}

.calendar-header {
  text-align: center;
  font-weight: 600;
  margin-bottom: 8px;
}

.calendar-grid {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  gap: 4px;
  text-align: center;
}

.day-name {
  font-weight: 500;
  font-size: 0.75rem;
  color: var(--color-text-muted);
}

.day {
  padding: 6px;
  border-radius: 6px;
  font-size: 0.875rem;
}

.day.today {
  background: var(--color-accent);
  color: var(--color-text-inverse);
}
</style>
