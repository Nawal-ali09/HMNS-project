import { beforeEach, describe, expect, it } from 'vitest'
import { estimateStorageUsage, filterAndSortResources } from '../useResources'
import type { Resource } from '@/services/localData'

describe('resource storage and library helpers', () => {
  beforeEach(() => localStorage.clear())

  it('estimates hmns storage and filters and sorts resources by name', () => {
    localStorage.setItem('hmns:resources', '1234')
    localStorage.setItem('hmns:notes', 'abc')
    localStorage.setItem('unrelated', 'ignored')
    const resources: Resource[] = [
      {
        id: 1,
        name: 'biology.pdf',
        data: '',
        url: '',
        size: 20,
        starred: true,
        uploadedAt: '2026-01-01',
      },
      {
        id: 2,
        name: 'Algebra.pdf',
        data: '',
        url: '',
        size: 30,
        starred: false,
        uploadedAt: '2026-01-02',
      },
    ]

    expect(estimateStorageUsage()).toBe(
      ('hmns:resources'.length + '1234'.length + 'hmns:notes'.length + 'abc'.length) * 2,
    )
    expect(
      filterAndSortResources(resources, { query: '.pdf', filter: 'starred', sort: 'name' }).map(
        (resource) => resource.name,
      ),
    ).toEqual(['biology.pdf'])
    expect(
      filterAndSortResources(resources, { sort: 'name' }).map((resource) => resource.name),
    ).toEqual(['Algebra.pdf', 'biology.pdf'])
  })
})
