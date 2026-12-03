import { useQuery } from '@tanstack/react-query'
import { fetchMyRecommendations } from './api'

export const recommendationKeys = {
  all: ['recommendations'] as const,
  me: () => ['recommendations', 'me'] as const,
}

export function useMyRecommendations() {
  return useQuery({
    queryKey: recommendationKeys.me(),
    queryFn: fetchMyRecommendations,
    staleTime: 1000 * 60 * 5,
  })
}
