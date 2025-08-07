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
  font-family: 'Poppins', sans-serif;
  background-color: #ffffff;
  color: #1f2937;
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
  color: #6b7280;
}

.day {
  padding: 6px;
  border-radius: 6px;
  font-size: 0.875rem;
}

.day.today {
  background: linear-gradient(45deg, #003092, #176bb4, #f69513, #ff6b6b);
  background-size: 200% 200%;
  color: white;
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
