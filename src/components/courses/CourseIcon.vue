<template>
  <component :is="icon" :size="size" stroke-width="1.8" aria-hidden="true" />
</template>

<script setup lang="ts">
import { computed, type Component } from 'vue'
import {
  BookOpen,
  Brain,
  Database,
  FlaskConical,
  Globe,
  Laptop,
  Monitor,
  Palette,
  Plug,
  Star,
  Stethoscope,
  TreeDeciduous,
  Wrench,
} from '@lucide/vue'

const props = withDefaults(defineProps<{ emoji?: string; size?: number }>(), {
  size: 20,
})

const icons: Record<string, Component> = {
  '📚': BookOpen,
  '🧪': FlaskConical,
  '🌍': Globe,
  '💻': Laptop,
  '🎨': Palette,
  '🧠': Brain,
  '🩺': Stethoscope,
  '⭐': Star,
  '🌳': TreeDeciduous,
  '🔌': Plug,
  '🖥️': Monitor,
  '🌐': Globe,
  '🔧': Wrench,
  '🗄️': Database,
}

const icon = computed(() => icons[props.emoji ?? ''] ?? BookOpen)
</script>
