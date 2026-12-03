import { apiClient } from '@/shared/api/client'
import type {
  GenreBreakdownItem,
  LibraryStatus,
  LibraryStatusCounts,
  UserStats,
} from '@/shared/api/types'
import { LIBRARY_STATUS_VALUES } from '@/shared/lib/library-status'

function toNumber(value: unknown, fallback = 0) {
  if (typeof value === 'number' && Number.isFinite(value)) return value
  if (typeof value === 'string' && value.trim() !== '') {
    const parsed = Number(value)
    if (Number.isFinite(parsed)) return parsed
  }
  return fallback
}

function normalizeStatusCounts(raw: unknown): LibraryStatusCounts {
  const source =
    raw && typeof raw === 'object' && !Array.isArray(raw)
      ? (raw as Record<string, unknown>)
      : {}

  const counts: LibraryStatusCounts = {}
  for (const status of LIBRARY_STATUS_VALUES) {
    counts[status] = toNumber(source[status], 0)
  }
  if (source.total != null) counts.total = toNumber(source.total, 0)
  return counts
}

function normalizeGenreBreakdown(raw: unknown): GenreBreakdownItem[] {
  if (!Array.isArray(raw)) return []

  const items: GenreBreakdownItem[] = []
  for (const item of raw) {
    if (!item || typeof item !== 'object') continue
    const row = item as Record<string, unknown>
    const count = toNumber(row.count ?? row.total, 0)
    if (count <= 0) continue
    const name =
      (typeof row.name === 'string' && row.name) ||
      (typeof row.genre === 'string' && row.genre) ||
      (typeof row.slug === 'string' && row.slug) ||
      'Outros'
    items.push({
      name,
      genre: typeof row.genre === 'string' ? row.genre : name,
      slug: typeof row.slug === 'string' ? row.slug : undefined,
      count,
    })
  }
  return items
}

export function normalizeUserStats(data: UserStats | Record<string, unknown>): UserStats {
  const raw = (data ?? {}) as Record<string, unknown>
  const libraryByStatus = normalizeStatusCounts(
    raw.library_by_status ?? raw.library_counts ?? raw.by_status,
  )

  const libraryTotal =
    toNumber(raw.library_total, NaN) ||
    toNumber(libraryByStatus.total, NaN) ||
    LIBRARY_STATUS_VALUES.reduce(
      (sum, status) => sum + toNumber(libraryByStatus[status as LibraryStatus], 0),
      0,
    )

  const averageRaw = raw.ratings_average ?? raw.rating_average
  const average =
    averageRaw == null || averageRaw === ''
      ? null
      : toNumber(averageRaw, 0)

  return {
    library_by_status: libraryByStatus,
    library_counts: libraryByStatus,
    library_total: libraryTotal,
    ratings_count: toNumber(raw.ratings_count, 0),
    ratings_average: average,
    rating_average: average,
    reviews_count: toNumber(raw.reviews_count, 0),
    lists_count: toNumber(raw.lists_count, 0),
    followers_count: toNumber(raw.followers_count, 0),
    following_count: toNumber(raw.following_count, 0),
    hours_played: toNumber(raw.hours_played ?? raw.hours_played_sum, 0),
    hours_played_sum: toNumber(raw.hours_played_sum ?? raw.hours_played, 0),
    genre_breakdown: normalizeGenreBreakdown(raw.genre_breakdown),
  }
}

export async function fetchMyStats() {
  const { data } = await apiClient.get<UserStats>('/stats/me')
  return normalizeUserStats(data)
}
