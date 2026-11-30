import { computed, ref, watch } from 'vue'
import { localData, type Resource } from '@/services/localData'

export const RESOURCE_STORAGE_LIMIT = 5 * 1024 * 1024

export type ResourceFilter = 'all' | 'starred' | 'recent' | number
export type ResourceSort = 'newest' | 'name' | 'size' | 'opened'

export function estimateDataSize(data: string) {
  const encoded = data.slice(data.indexOf(',') + 1)
  const padding = encoded.endsWith('==') ? 2 : encoded.endsWith('=') ? 1 : 0
  return Math.max(0, Math.floor((encoded.length * 3) / 4) - padding)
}

export function estimateStorageUsage(storage: Storage = localStorage) {
  let bytes = 0
  for (let index = 0; index < storage.length; index += 1) {
    const key = storage.key(index)
    if (!key?.startsWith('hmns:')) continue
    const value = storage.getItem(key) ?? ''
    bytes += (key.length + value.length) * 2
  }
  return bytes
}

export function estimateResourceStorageCost(data: string, name: string) {
  const record = JSON.stringify({
    id: 0,
    name,
    data,
    size: estimateDataSize(data),
    uploadedAt: new Date().toISOString(),
  })
  return record.length * 2
}

function timestamp(value?: string) {
  const parsed = Date.parse(value ?? '')
  return Number.isFinite(parsed) ? parsed : 0
}

export function filterAndSortResources(
  resources: Resource[],
  options: {
    query?: string
    filter?: ResourceFilter
    sort?: ResourceSort
    now?: number
  } = {},
) {
  const query = options.query?.trim().toLocaleLowerCase() ?? ''
  const now = options.now ?? Date.now()
  const cutoff = now - 30 * 24 * 60 * 60 * 1000
  const filtered = resources.filter((resource) => {
    if (query && !resource.name.toLocaleLowerCase().includes(query)) return false
    if (options.filter === 'starred' && !resource.starred) return false
    if (
      options.filter === 'recent' &&
      Math.max(timestamp(resource.lastOpenedAt), timestamp(resource.uploadedAt)) < cutoff
    ) {
      return false
    }
    return typeof options.filter !== 'number' || resource.courseId === options.filter
  })

  return filtered.sort((a, b) => {
    switch (options.sort) {
      case 'name':
        return a.name.localeCompare(b.name, undefined, { sensitivity: 'base' })
      case 'size':
        return (b.size ?? estimateDataSize(b.data)) - (a.size ?? estimateDataSize(a.data))
      case 'opened':
        return timestamp(b.lastOpenedAt) - timestamp(a.lastOpenedAt)
      default:
        return timestamp(b.uploadedAt) - timestamp(a.uploadedAt)
    }
  })
}

export function useResources(initialCourse: number | null = null) {
  const items = ref<Resource[]>([])
  const query = ref('')
  const filter = ref<ResourceFilter>(initialCourse ?? 'all')
  const sort = ref<ResourceSort>('newest')
  const selectedIds = ref<number[]>([])
  const view = ref<'grid' | 'list'>('grid')
  const storageUsage = ref(0)
  const visibleResources = computed(() =>
    filterAndSortResources(items.value, {
      query: query.value,
      filter: filter.value,
      sort: sort.value,
    }),
  )

  function refresh() {
    items.value = localData.resources.list()
    storageUsage.value = estimateStorageUsage()
    selectedIds.value = selectedIds.value.filter((id) =>
      items.value.some((resource) => resource.id === id),
    )
  }

  function canStore(data: string, name: string) {
    return storageUsage.value + estimateResourceStorageCost(data, name) <= RESOURCE_STORAGE_LIMIT
  }

  function saveFile(name: string, data: string, courseId: number | null, size: number) {
    if (!canStore(data, name)) {
      throw new Error('This PDF may exceed the remaining browser storage space.')
    }
    const resource = localData.resources.add(name, data, {
      size,
      uploadedAt: new Date().toISOString(),
      courseId: courseId ?? undefined,
    })
    refresh()
    return resource
  }

  watch(
    () => view.value,
    (value) => localStorage.setItem('hmns:resources:view', value),
  )

  return {
    items,
    query,
    filter,
    sort,
    selectedIds,
    view,
    storageUsage,
    visibleResources,
    refresh,
    canStore,
    saveFile,
  }
}
