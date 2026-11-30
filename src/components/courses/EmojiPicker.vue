<template>
  <div class="course-emoji-picker" role="group" aria-label="Choose a course emoji">
    <button
      v-for="emoji in emojis"
      :key="emoji"
      type="button"
      :aria-label="`Use ${emoji} as the course emoji`"
      :aria-pressed="modelValue === emoji"
      @click="$emit('update:modelValue', emoji)"
    >
      {{ emoji }}
    </button>
  </div>
</template>

<script setup lang="ts">
defineProps<{ modelValue: string }>()
defineEmits<{ 'update:modelValue': [value: string] }>()

const emojis = [
  '📚',
  '🧪',
  '🧬',
  '🔭',
  '🌱',
  '🌍',
  '🗺️',
  '🏛️',
  '🧮',
  '📐',
  '📏',
  '💻',
  '⌨️',
  '🤖',
  '🎨',
  '🖌️',
  '🎭',
  '🎼',
  '🎹',
  '✍️',
  '📝',
  '📖',
  '🗣️',
  '🌐',
  '⚖️',
  '💼',
  '📊',
  '📈',
  '🧠',
  '💡',
  '🩺',
  '🧫',
  '⚗️',
  '🌤️',
  '⭐',
  '🚀',
  '🧭',
  '🔢',
  '📷',
  '🪴',
]
</script>
