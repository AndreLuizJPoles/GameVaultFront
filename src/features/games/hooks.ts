import { useInfiniteQuery, useQuery } from '@tanstack/react-query'
import {
  getDiscoverWithFallback,
  getGameBySlug,
  getGameRatingSummary,
  getGenres,
  getPlatforms,
  listGames,
  searchGames,
} from './api'
import type { ListGamesParams } from '@/shared/api/types'

export const gameKeys = {
  all: ['games'] as const,
  search: (query: string, page: number) => ['games', 'search', query, page] as const,
  list: (params: ListGamesParams) => ['games', 'list', params] as const,
  detail: (slug: string) => ['games', 'detail', slug] as const,
  genres: ['games', 'genres'] as const,
  platforms: ['games', 'platforms'] as const,
  discover: ['games', 'discover'] as const,
  ratingSummary: (slug: string) => ['games', 'rating-summary', slug] as const,
}

export function useGameSearch(query: string, page = 1) {
  const trimmed = query.trim()

  return useQuery({
    queryKey: gameKeys.search(trimmed, page),
    queryFn: () => searchGames(trimmed, page),
    enabled: trimmed.length >= 2,
    staleTime: 1000 * 60,
  })
}

export function useGamesList(params: ListGamesParams) {
  return useInfiniteQuery({
    queryKey: gameKeys.list(params),
    queryFn: ({ pageParam }) =>
      listGames({
        ...params,
        page: pageParam,
      }),
    initialPageParam: 1,
    getNextPageParam: (lastPage) => {
      const page = lastPage.page ?? 1
      const pageSize = lastPage.page_size ?? 20
      if (lastPage.results.length === 0) return undefined
      if (lastPage.next) return page + 1
      if (lastPage.total_pages && page < lastPage.total_pages) return page + 1
      if (typeof lastPage.count === 'number') {
        if (page * pageSize < lastPage.count) return page + 1
        return undefined
      }
      if (lastPage.results.length >= pageSize) return page + 1
      return undefined
    },
    staleTime: 1000 * 60,
  })
}

export function useGameDetail(slug: string) {
  return useQuery({
    queryKey: gameKeys.detail(slug),
    queryFn: () => getGameBySlug(slug),
    enabled: Boolean(slug),
    staleTime: 1000 * 60,
  })
}

export function useGenres() {
  return useQuery({
    queryKey: gameKeys.genres,
    queryFn: getGenres,
    staleTime: 1000 * 60 * 30,
    retry: 1,
  })
}

export function usePlatforms() {
  return useQuery({
    queryKey: gameKeys.platforms,
    queryFn: getPlatforms,
    staleTime: 1000 * 60 * 30,
    retry: 1,
  })
}

export function useDiscover() {
  return useQuery({
    queryKey: gameKeys.discover,
    queryFn: getDiscoverWithFallback,
    staleTime: 1000 * 60 * 5,
  })
}

export function useGameRatingSummary(slug: string, enabled = true) {
  return useQuery({
    queryKey: gameKeys.ratingSummary(slug),
    queryFn: () => getGameRatingSummary(slug),
    enabled: Boolean(slug) && enabled,
    staleTime: 1000 * 60,
    retry: false,
  })
}
