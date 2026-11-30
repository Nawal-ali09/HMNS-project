<template>
  <textarea
    v-bind="$attrs"
    :id="id"
    v-model="model"
    :rows="rows"
    :placeholder="placeholder"
    :class="['ui-field', 'ui-textarea', { 'ui-field--error': !!error }]"
    :aria-invalid="error ? 'true' : undefined"
    :aria-describedby="error ? `${id}-error` : undefined"
  />
  <span v-if="error" :id="`${id}-error`" class="ui-field-error">{{ error }}</span>
</template>

<script setup lang="ts">
defineOptions({ inheritAttrs: false })

withDefaults(
  defineProps<{
    id: string
    rows?: number
    placeholder?: string
    error?: string
  }>(),
  { rows: 4, placeholder: '', error: '' },
)

const model = defineModel<string>()
</script>

<style scoped>
.ui-textarea {
  min-height: 7rem;
  resize: vertical;
}

.ui-field-error {
  display: block;
  margin-top: var(--space-1);
  color: var(--color-danger);
  font-size: var(--text-small);
}

.ui-field--error {
  border-color: var(--color-danger);
}
</style>
