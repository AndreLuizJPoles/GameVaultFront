import { useQuery } from '@tanstack/react-query'
import { fetchFeed } from './api'

export const feedKeys = {
  all: ['feed'] as const,
  page: (page: number) => ['feed', page] as const,
}

export function useFeed(page = 1) {
  return useQuery({
    queryKey: feedKeys.page(page),
    queryFn: () => fetchFeed(page),
    staleTime: 1000 * 30,
  })
}
