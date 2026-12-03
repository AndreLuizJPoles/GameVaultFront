import { useQuery } from '@tanstack/react-query'
import { getGameRankings, getMyRankings } from './api'

export const rankingKeys = {
  all: ['rankings'] as const,
  games: (params: { genre?: string; platform?: string; page?: number }) =>
    ['rankings', 'games', params] as const,
  me: (page?: number) => ['rankings', 'me', page ?? 1] as const,
}

export function useGameRankings(params: {
  genre?: string
  platform?: string
  page?: number
} = {}) {
  return useQuery({
    queryKey: rankingKeys.games(params),
    queryFn: () => getGameRankings(params),
    staleTime: 1000 * 60,
  })
}

export function useMyRankings(page = 1) {
  return useQuery({
    queryKey: rankingKeys.me(page),
    queryFn: () => getMyRankings(page),
    staleTime: 1000 * 30,
  })
}
