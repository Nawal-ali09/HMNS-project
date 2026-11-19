<template>
  <input
    v-bind="$attrs"
    :id="id"
    v-model="model"
    :type="type"
    :placeholder="placeholder"
    :class="['ui-field', { 'ui-field--error': !!error }]"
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
    type?: string
    placeholder?: string
    error?: string
  }>(),
  { type: 'text', placeholder: '', error: '' },
)

const model = defineModel<string | number | undefined>()
</script>

<style scoped>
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
