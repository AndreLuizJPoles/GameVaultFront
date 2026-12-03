import { apiClient } from '@/shared/api/client'
import type { ActivityEvent, PaginatedFeed } from '@/shared/api/types'

function normalizeFeed(data: PaginatedFeed | ActivityEvent[]): PaginatedFeed {
  if (Array.isArray(data)) {
    return { results: data, count: data.length, page: 1 }
  }

  return {
    results: data.results ?? [],
    count: data.count,
    page: data.page,
    page_size: data.page_size,
    total_pages: data.total_pages,
    next: data.next,
    previous: data.previous,
  }
}

export async function fetchFeed(page = 1) {
  const { data } = await apiClient.get<PaginatedFeed | ActivityEvent[]>('/feed', {
    params: { page },
  })
  return normalizeFeed(data)
}
