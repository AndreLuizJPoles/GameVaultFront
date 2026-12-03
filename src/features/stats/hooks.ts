import { useQuery } from '@tanstack/react-query'
import { fetchMyStats } from './api'

export const statsKeys = {
  all: ['stats'] as const,
  me: () => ['stats', 'me'] as const,
}

export function useMyStats() {
  return useQuery({
    queryKey: statsKeys.me(),
    queryFn: fetchMyStats,
    staleTime: 1000 * 60,
  })
}
