import { computed, ref, toValue, type MaybeRef, type Ref } from 'vue'
import type { RouteLocationNormalizedLoaded, Router } from 'vue-router'
import type { Course, CourseStatus } from '@/services/localData'

export type CourseHubFilter = 'all' | CourseStatus

export function useCourseHub(
  courses: Ref<Course[]>,
  route: MaybeRef<RouteLocationNormalizedLoaded>,
  router: Router,
) {
  const searchQuery = ref('')
  const statusFilter = ref<CourseHubFilter>('all')

  const filteredCourses = computed(() => {
    const query = searchQuery.value.trim().toLocaleLowerCase()
    return courses.value.filter((course) => {
      const matchesStatus = statusFilter.value === 'all' || course.status === statusFilter.value
      const matchesQuery =
        !query ||
        `${course.title} ${course.instructor} ${course.category}`
          .toLocaleLowerCase()
          .includes(query)
      return matchesStatus && matchesQuery
    })
  })

  const selectedCourse = computed(() => {
    const selectedId = Number(toValue(route).query.course)
    if (Number.isSafeInteger(selectedId) && selectedId > 0) {
      const match = courses.value.find((course) => course.id === selectedId)
      if (match) return match
    }
    return courses.value.find((course) => course.status === 'active') ?? courses.value[0] ?? null
  })

  function selectCourse(course: Course) {
    const currentRoute = toValue(route)
    return router.replace({
      path: currentRoute.path,
      query: { ...currentRoute.query, course: String(course.id) },
    })
  }

  function clearSelection() {
    const currentRoute = toValue(route)
    const query = { ...currentRoute.query }
    delete query.course
    void router.replace({ path: currentRoute.path, query })
  }

  function moveSelection(direction: -1 | 1) {
    if (!filteredCourses.value.length) return
    const currentIndex = filteredCourses.value.findIndex(
      (course) => course.id === selectedCourse.value?.id,
    )
    const nextIndex =
      currentIndex < 0
        ? direction === 1
          ? 0
          : filteredCourses.value.length - 1
        : (currentIndex + direction + filteredCourses.value.length) % filteredCourses.value.length
    void selectCourse(filteredCourses.value[nextIndex])
  }

  return {
    searchQuery,
    statusFilter,
    filteredCourses,
    selectedCourse,
    selectCourse,
    clearSelection,
    moveSelection,
  }
}
