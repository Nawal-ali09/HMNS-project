<template>
  <div class="assignment-groups">
    <section
      v-for="group in ASSIGNMENT_GROUPS"
      v-show="groups[group.key].length"
      :key="group.key"
      class="assignment-group"
      :aria-labelledby="`assignment-group-${group.key}`"
    >
      <button
        class="assignment-group__heading"
        type="button"
        :aria-expanded="!collapsed.has(group.key)"
        @click="toggle(group.key)"
      >
        <span :id="`assignment-group-${group.key}`">{{ group.label }}</span>
        <span>{{ groups[group.key].length }}</span>
        <ChevronDown :size="17" :class="{ 'is-collapsed': collapsed.has(group.key) }" />
      </button>
      <TransitionGroup
        v-if="!collapsed.has(group.key)"
        name="assignment-list"
        tag="div"
        class="assignment-group__items"
      >
        <AssignmentRow
          v-for="assignment in groups[group.key]"
          :key="assignment.id"
          :assignment="assignment"
          :courses="courses"
          :query="query"
          @open="emit('open', assignment)"
          @toggle="emit('toggle', assignment)"
          @edit="emit('edit', assignment)"
          @delete="emit('delete', assignment)"
        />
      </TransitionGroup>
    </section>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { ChevronDown } from '@lucide/vue'
import AssignmentRow from '@/components/assignments/AssignmentRow.vue'
import { ASSIGNMENT_GROUPS, type AssignmentGroup } from '@/composables/useAssignments'
import type { Assignment, Course } from '@/services/localData'

defineProps<{
  groups: Record<AssignmentGroup, Assignment[]>
  courses: Course[]
  query: string
}>()
const emit = defineEmits<{
  open: [assignment: Assignment]
  toggle: [assignment: Assignment]
  edit: [assignment: Assignment]
  delete: [assignment: Assignment]
}>()
const collapsed = ref(new Set<AssignmentGroup>(['done']))
function toggle(group: AssignmentGroup) {
  const next = new Set(collapsed.value)
  if (next.has(group)) next.delete(group)
  else next.add(group)
  collapsed.value = next
}
</script>

<style scoped>
.assignment-groups {
  display: grid;
  gap: var(--space-3);
}
.assignment-group {
  display: grid;
  gap: var(--space-2);
}
.assignment-group__heading {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  padding: var(--space-2) 0;
  border: 0;
  background: transparent;
  color: var(--color-text-secondary);
  font: inherit;
  font-weight: 700;
  text-align: left;
  cursor: pointer;
}
.assignment-group__heading > span:nth-child(2) {
  color: var(--color-text-muted);
  font-size: var(--text-small);
}
.assignment-group__heading svg {
  margin-left: auto;
  transition: transform var(--duration-fast) ease;
}
.assignment-group__heading svg.is-collapsed {
  transform: rotate(-90deg);
}
.assignment-group__items {
  display: grid;
  gap: var(--space-2);
}
.assignment-list-enter-active,
.assignment-list-leave-active,
.assignment-list-move {
  transition:
    opacity var(--duration-fast) ease,
    transform var(--duration-fast) ease;
}
.assignment-list-enter-from,
.assignment-list-leave-to {
  opacity: 0;
  transform: translateY(8px);
}
.assignment-list-leave-active {
  position: absolute;
}
@media (prefers-reduced-motion: reduce) {
  .assignment-group__heading svg,
  .assignment-list-enter-active,
  .assignment-list-leave-active,
  .assignment-list-move {
    transition: none;
  }
}
</style>
