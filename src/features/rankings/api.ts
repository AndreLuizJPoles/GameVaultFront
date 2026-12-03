import { apiClient } from '@/shared/api/client'
import type { PaginatedRankings, RankingItem } from '@/shared/api/types'

function normalizeRankings(
  data: PaginatedRankings | RankingItem[],
): PaginatedRankings {
  if (Array.isArray(data)) {
    return { results: data, count: data.length, page: 1 }
  }

  const m = data.m ?? data.meta?.m
  const globalMean = data.global_mean ?? data.meta?.global_mean ?? data.meta?.C ?? null

  return {
    results: data.results ?? [],
    count: data.count,
    page: data.page,
    page_size: data.page_size,
    total_pages: data.total_pages,
    next: data.next,
    previous: data.previous,
    m,
    global_mean: globalMean,
    meta: {
      m,
      C: globalMean ?? undefined,
      global_mean: globalMean ?? undefined,
    },
  }
}

export async function getGameRankings(params: {
  genre?: string
  platform?: string
  page?: number
} = {}) {
  const { data } = await apiClient.get<PaginatedRankings | RankingItem[]>(
    '/rankings/games',
    {
      params: {
        genre: params.genre || undefined,
        platform: params.platform || undefined,
        page: params.page ?? 1,
      },
    },
  )
  return normalizeRankings(data)
}

export async function getMyRankings(page = 1) {
  const { data } = await apiClient.get<PaginatedRankings | RankingItem[]>(
    '/rankings/me',
    { params: { page } },
  )
  return normalizeRankings(data)
}
