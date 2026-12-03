import { apiClient } from '@/shared/api/client'
import type {
  DiscoverResponse,
  FilterOption,
  GameDetail,
  GameSummary,
  ListGamesParams,
  PaginatedGames,
  RatingSummary,
} from '@/shared/api/types'
import { normalizeGamesResponse } from '@/shared/lib/games'

export async function listGames(params: ListGamesParams = {}) {
  try {
    const { data } = await apiClient.get<PaginatedGames | GameSummary[]>('/games', {
      params: {
        q: params.q || undefined,
        genre: params.genre || undefined,
        platform: params.platform || undefined,
        ordering: params.ordering || undefined,
        page: params.page ?? 1,
        page_size: params.page_size ?? 20,
      },
    })
    return normalizeGamesResponse(data)
  } catch {
    const { data } = await apiClient.get<PaginatedGames | GameSummary[]>('/games/search', {
      params: {
        q: params.q ?? '',
        page: params.page ?? 1,
      },
    })
    return normalizeGamesResponse(data)
  }
}

export async function searchGames(query: string, page = 1) {
  const { data } = await apiClient.get<PaginatedGames | GameSummary[]>('/games/search', {
    params: {
      q: query,
      page,
    },
  })

  return normalizeGamesResponse(data)
}

export async function getGameBySlug(slug: string) {
  const { data } = await apiClient.get<GameDetail>(`/games/${slug}`)
  return data
}

export async function getGenres() {
  const { data } = await apiClient.get<FilterOption[] | { results: FilterOption[] }>('/games/genres')
  if (Array.isArray(data)) return data
  return data.results ?? []
}

export async function getPlatforms() {
  const { data } = await apiClient.get<FilterOption[] | { results: FilterOption[] }>(
    '/games/platforms',
  )
  if (Array.isArray(data)) return data
  return data.results ?? []
}

export async function getDiscover() {
  const { data } = await apiClient.get<DiscoverResponse>('/games/discover')
  return {
    sections: data.sections ?? [],
  }
}

export async function getDiscoverWithFallback() {
  try {
    return await getDiscover()
  } catch {
    const fallbackQueries = [
      { key: 'trending', title: 'Em alta', q: 'popular' },
      { key: 'new_releases', title: 'Lançamentos', q: '2024' },
      { key: 'top_rated', title: 'Mais bem avaliados', q: 'rpg' },
    ]

    const sections = await Promise.all(
      fallbackQueries.map(async (section) => {
        try {
          const result = await searchGames(section.q, 1)
          return {
            key: section.key,
            title: section.title,
            items: result.results.slice(0, 10),
          }
        } catch {
          return {
            key: section.key,
            title: section.title,
            items: [] as GameSummary[],
          }
        }
      }),
    )

    return { sections: sections.filter((section) => section.items.length > 0) }
  }
}

export async function getGameRatingSummary(slug: string) {
  const { data } = await apiClient.get<RatingSummary>(`/games/${slug}/ratings/summary`)
  return data
}
