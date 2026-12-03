import { apiClient } from '@/shared/api/client'
import type {
  GameSummary,
  RecommendationItem,
  RecommendationsResponse,
} from '@/shared/api/types'

function isGameLike(value: unknown): value is GameSummary {
  if (!value || typeof value !== 'object') return false
  const row = value as Record<string, unknown>
  return typeof row.slug === 'string' && typeof row.name === 'string'
}

export function normalizeRecommendationItem(item: RecommendationItem): {
  game: GameSummary
  reason: string
} | null {
  if (item.game && isGameLike(item.game)) {
    return {
      game: item.game,
      reason: item.reason?.trim() || 'Para você',
    }
  }

  if (typeof item.slug === 'string' && typeof item.name === 'string') {
    return {
      game: {
        id: item.id,
        rawg_id: item.rawg_id,
        slug: item.slug,
        name: item.name,
        cover_url: item.cover_url,
        background_image: item.background_image,
        released: item.released,
        released_at: item.released_at,
        rating: item.rating,
        metacritic: item.metacritic,
        genres: item.genres,
        platforms: item.platforms,
      },
      reason: item.reason?.trim() || 'Para você',
    }
  }

  return null
}

export function normalizeRecommendations(
  data: RecommendationsResponse | RecommendationItem[],
): RecommendationsResponse {
  const rows = Array.isArray(data) ? data : (data.results ?? [])
  const results = rows.filter((item) => normalizeRecommendationItem(item) != null)

  return {
    results,
    count: Array.isArray(data) ? results.length : (data.count ?? results.length),
  }
}

export async function fetchMyRecommendations() {
  const { data } = await apiClient.get<RecommendationsResponse | RecommendationItem[]>(
    '/recommendations/me',
  )
  return normalizeRecommendations(data)
}
