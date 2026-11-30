<template>
  <section class="dashboard-card dashboard-error-card" role="alert">
    <div>
      <h2>{{ title }}</h2>
      <p>{{ message }}</p>
    </div>
    <AppButton variant="secondary" @click="emit('retry')">Try again</AppButton>
  </section>
</template>

<script setup lang="ts">
import AppButton from '@/components/ui/AppButton.vue'

defineProps<{ title: string; message: string }>()
const emit = defineEmits<{ retry: [] }>()
</script>
