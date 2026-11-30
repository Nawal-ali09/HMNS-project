<template>
  <div class="dashboard-study-chart">
    <div v-if="totalMinutes" class="dashboard-study-chart__summary">
      <strong>{{ formatMinutes(totalMinutes) }}</strong>
      <span>studied this week</span>
      <StatusBadge tone="accent">{{ streak }} day streak</StatusBadge>
    </div>
    <AppEmptyState
      v-if="!totalMinutes"
      title="No study sessions yet"
      description="Start your first timer to see your weekly study time."
    />
    <div ref="plotElement" class="dashboard-study-chart__plot">
      <Bar v-if="totalMinutes" :data="chartData" :options="chartOptions" />
    </div>
    <table class="visually-hidden">
      <caption>
        Study minutes by day this week
      </caption>
      <thead>
        <tr>
          <th scope="col">Day</th>
          <th scope="col">Minutes</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="day in data" :key="day.date">
          <th scope="row">{{ dayLabel(day.date) }}</th>
          <td>{{ day.minutes }}</td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue'
import type { ChartOptions } from 'chart.js'
import { Bar } from 'vue-chartjs'
import { BarElement, CategoryScale, Chart as ChartJS, LinearScale, Tooltip } from 'chart.js'
import AppEmptyState from '@/components/ui/EmptyState.vue'
import StatusBadge from '@/components/ui/StatusBadge.vue'

ChartJS.register(BarElement, CategoryScale, LinearScale, Tooltip)

const props = defineProps<{
  data: { date: string; minutes: number }[]
  totalMinutes: number
  streak: number
  today: Date
}>()
const themeRevision = ref(0)
const plotElement = ref<HTMLElement | null>(null)
const plotWidth = ref(0)
let themeObserver: MutationObserver | undefined
let resizeObserver: ResizeObserver | undefined
const todayKey = computed(() => dateKey(props.today))
const chartDays = computed(() => {
  if (plotWidth.value >= 340 || props.data.length <= 3) return props.data
  const todayIndex = props.data.findIndex((item) => item.date === todayKey.value)
  const start = Math.max(
    0,
    Math.min(todayIndex < 0 ? props.data.length - 3 : todayIndex - 1, props.data.length - 3),
  )
  return props.data.slice(start, start + 3)
})
const chartData = computed(() => {
  void themeRevision.value
  const accent = cssVariable('--color-accent')
  const muted = cssVariable('--color-info')
  return {
    labels: chartDays.value.map((item) => dayLabel(item.date)),
    datasets: [
      {
        data: chartDays.value.map((item) => item.minutes),
        backgroundColor: chartDays.value.map((item) =>
          item.date === todayKey.value ? accent : `color-mix(in srgb, ${muted} 60%, transparent)`,
        ),
        borderRadius: 7,
        maxBarThickness: 30,
      },
    ],
  }
})
const chartOptions = computed<ChartOptions<'bar'>>(() => {
  void themeRevision.value
  const muted = cssVariable('--color-text-muted')
  const border = cssVariable('--color-border')
  return {
    responsive: true,
    maintainAspectRatio: false,
    animation: { duration: 700 },
    plugins: {
      legend: { display: false },
      tooltip: {
        callbacks: { label: (context) => `${Number(context.raw)} minutes` },
      },
    },
    scales: {
      x: { grid: { display: false }, ticks: { color: muted } },
      y: {
        beginAtZero: true,
        grid: { color: border },
        ticks: { color: muted, precision: 0 },
      },
    },
  }
})

function cssVariable(name: string) {
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim() || '#176bb4'
}
function dateKey(date: Date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
}
function dayLabel(value: string) {
  return new Date(`${value}T12:00:00`).toLocaleDateString(undefined, { weekday: 'short' })
}
function formatMinutes(minutes: number) {
  const hours = Math.floor(minutes / 60)
  const remainder = minutes % 60
  return hours ? `${hours}h ${remainder}m` : `${remainder}m`
}

function resizeChart() {
  const canvas = plotElement.value?.querySelector('canvas')
  if (canvas) ChartJS.getChart(canvas)?.resize()
}

function handleDashboardCardResize(event: Event) {
  const detail = (event as CustomEvent<{ id: string }>).detail
  if (detail?.id === 'study') requestAnimationFrame(resizeChart)
}

onMounted(() => {
  themeObserver = new MutationObserver(() => (themeRevision.value += 1))
  themeObserver.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['data-theme', 'data-accent'],
  })
  if (plotElement.value && typeof ResizeObserver !== 'undefined') {
    resizeObserver = new ResizeObserver((entries) => {
      plotWidth.value = entries[0]?.contentRect.width ?? 0
      requestAnimationFrame(resizeChart)
    })
    resizeObserver.observe(plotElement.value)
  }
  window.addEventListener('dashboard-card-resize', handleDashboardCardResize)
})
onUnmounted(() => {
  themeObserver?.disconnect()
  resizeObserver?.disconnect()
  window.removeEventListener('dashboard-card-resize', handleDashboardCardResize)
})
</script>
