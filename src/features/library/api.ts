import { apiClient } from '@/shared/api/client'
import type {
  LibraryEntry,
  LibraryStatus,
  PaginatedLibrary,
  UpsertLibraryPayload,
} from '@/shared/api/types'

function normalizeLibraryResponse(
  data: PaginatedLibrary | LibraryEntry[],
): PaginatedLibrary {
  if (Array.isArray(data)) {
    return { results: data, count: data.length, page: 1 }
  }

  return {
    results: data.results ?? [],
    count: data.count,
    page: data.page,
    total_pages: data.total_pages,
    next: data.next,
    previous: data.previous,
  }
}

export async function getLibrary(params: {
  status?: LibraryStatus | ''
  is_favorite?: boolean
  page?: number
} = {}) {
  const { data } = await apiClient.get<PaginatedLibrary | LibraryEntry[]>('/library', {
    params: {
      status: params.status || undefined,
      is_favorite: params.is_favorite,
      page: params.page ?? 1,
    },
  })

  return normalizeLibraryResponse(data)
}

export async function upsertLibraryEntry(gameId: string, payload: UpsertLibraryPayload) {
  const { data } = await apiClient.put<LibraryEntry>(`/library/${gameId}`, payload)
  return data
}

export async function deleteLibraryEntry(gameId: string) {
  await apiClient.delete(`/library/${gameId}`)
}

export async function patchLibraryFavorite(
  gameId: string,
  isFavorite: boolean,
  currentStatus?: LibraryStatus,
) {
  try {
    const { data } = await apiClient.patch<LibraryEntry>(`/library/${gameId}/favorite`, {
      is_favorite: isFavorite,
    })
    return data
  } catch {
    const { data } = await apiClient.put<LibraryEntry>(`/library/${gameId}`, {
      status: currentStatus || 'wishlist',
      is_favorite: isFavorite,
    })
    return data
  }
}

export async function exportLibrary() {
  const response = await apiClient.get<Blob | Record<string, unknown>>('/library/export', {
    responseType: 'blob',
  })

  const contentType = String(response.headers['content-type'] || 'application/json')
  const disposition = String(response.headers['content-disposition'] || '')
  const matchedName = /filename\*?=(?:UTF-8''|")?([^\";]+)/i.exec(disposition)
  const filename = matchedName
    ? decodeURIComponent(matchedName[1].replace(/"/g, ''))
    : `gamevault-biblioteca-${new Date().toISOString().slice(0, 10)}.json`

  const blob =
    response.data instanceof Blob
      ? response.data
      : new Blob([JSON.stringify(response.data, null, 2)], {
          type: contentType.includes('json') ? 'application/json' : contentType,
        })

  return { blob, filename }
}
