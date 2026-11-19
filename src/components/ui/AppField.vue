<template>
  <div class="ui-form-field">
    <label :for="forId" class="ui-form-field__label">
      {{ label }}
      <span v-if="required" aria-hidden="true" class="ui-form-field__required">*</span>
    </label>
    <slot />
    <p v-if="help && !error" class="ui-form-field__help">{{ help }}</p>
    <p v-if="error" class="ui-form-field__error" role="alert">{{ error }}</p>
  </div>
</template>

<script setup lang="ts">
withDefaults(
  defineProps<{
    forId: string
    label: string
    help?: string
    error?: string
    required?: boolean
  }>(),
  { help: '', error: '', required: false },
)
</script>

<style scoped>
.ui-form-field {
  display: grid;
  gap: var(--space-2);
}

.ui-form-field__label {
  color: var(--color-text-secondary);
  font-size: var(--text-small);
  font-weight: 600;
}

.ui-form-field__required,
.ui-form-field__error {
  color: var(--color-danger);
}

.ui-form-field__help,
.ui-form-field__error {
  margin: 0;
  font-size: var(--text-small);
}

.ui-form-field__help {
  color: var(--color-text-muted);
}
</style>
