import type { GameSummary, PaginatedGames } from '@/shared/api/types'

export function getGameImageUrl(game: Pick<GameSummary, 'cover_url' | 'background_image'>) {
  return game.cover_url || game.background_image || null
}

export function getGameReleaseDate(game: Pick<GameSummary, 'released' | 'released_at'>) {
  return game.released_at || game.released || null
}

export function getGameReleaseYear(game: Pick<GameSummary, 'released' | 'released_at'>) {
  const value = getGameReleaseDate(game)
  if (!value) return null
  const year = new Date(value).getFullYear()
  return Number.isFinite(year) ? year : null
}

export function normalizeGamesResponse(data: PaginatedGames | GameSummary[]): PaginatedGames {
  if (Array.isArray(data)) {
    return { results: data, count: data.length, page: 1 }
  }

  return {
    results: data.results ?? [],
    count: data.count,
    page: data.page,
    page_size: data.page_size,
    total_pages: data.total_pages,
    next: data.next,
    previous: data.previous,
  }
}

export function stripHtml(html: string) {
  return html
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/p>/gi, '\n\n')
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .trim()
}
