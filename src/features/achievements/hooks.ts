import { useQuery } from '@tanstack/react-query'
import { fetchMyAchievements } from './api'

export const achievementKeys = {
  all: ['achievements'] as const,
  me: () => ['achievements', 'me'] as const,
}

export function useMyAchievements() {
  return useQuery({
    queryKey: achievementKeys.me(),
    queryFn: fetchMyAchievements,
    staleTime: 1000 * 60,
  })
}
