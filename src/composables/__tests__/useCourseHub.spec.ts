import { ref } from 'vue'
import { createMemoryHistory, createRouter } from 'vue-router'
import { describe, expect, it } from 'vitest'
import { useCourseHub } from '../useCourseHub'
import type { Course } from '@/services/localData'

describe('useCourseHub', () => {
  it('filters courses and selects courses through the route query', async () => {
    const router = createRouter({
      history: createMemoryHistory(),
      routes: [{ path: '/courses', component: { template: '<div />' } }],
    })
    await router.push('/courses')

    const courses = ref<Course[]>([
      {
        id: 1,
        title: 'Biology',
        instructor: 'Dr. Lee',
        category: 'Science',
        status: 'active',
      },
      {
        id: 2,
        title: 'World History',
        instructor: 'Prof. Khan',
        category: 'Humanities',
        status: 'completed',
      },
    ])
    const hub = useCourseHub(courses, router.currentRoute, router)

    expect(hub.selectedCourse.value?.id).toBe(1)
    hub.searchQuery.value = 'history'
    expect(hub.filteredCourses.value.map((course) => course.id)).toEqual([2])

    await hub.selectCourse(courses.value[1])
    expect(router.currentRoute.value.query.course).toBe('2')
    expect(hub.selectedCourse.value?.title).toBe('World History')
  })
})
