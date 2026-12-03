import { apiClient } from '@/shared/api/client'
import type {
  AddListGamePayload,
  CreateListPayload,
  GameList,
  ListPrivacy,
  PaginatedLists,
  ReorderListGamesPayload,
  UpdateListPayload,
} from '@/shared/api/types'

function normalizeLists(data: PaginatedLists | GameList[]): PaginatedLists {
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

export async function listLists(params: {
  user_id?: string
  privacy?: ListPrivacy | ''
  page?: number
} = {}) {
  const { data } = await apiClient.get<PaginatedLists | GameList[]>('/lists', {
    params: {
      user_id: params.user_id || undefined,
      privacy: params.privacy || undefined,
      page: params.page ?? 1,
    },
  })
  return normalizeLists(data)
}

export async function getList(listId: string) {
  const { data } = await apiClient.get<GameList>(`/lists/${listId}`)
  return data
}

export async function createList(payload: CreateListPayload) {
  const { data } = await apiClient.post<GameList>('/lists', payload)
  return data
}

export async function updateList(listId: string, payload: UpdateListPayload) {
  const { data } = await apiClient.patch<GameList>(`/lists/${listId}`, payload)
  return data
}

export async function deleteList(listId: string) {
  await apiClient.delete(`/lists/${listId}`)
}

export async function addGameToList(listId: string, payload: AddListGamePayload) {
  const { data } = await apiClient.post<GameList>(`/lists/${listId}/games`, payload)
  return data
}

export async function removeGameFromList(listId: string, gameId: string) {
  await apiClient.delete(`/lists/${listId}/games/${gameId}`)
}

export async function reorderListGames(listId: string, payload: ReorderListGamesPayload) {
  const { data } = await apiClient.patch<GameList>(
    `/lists/${listId}/games/reorder`,
    payload,
  )
  return data
}

export async function duplicateList(listId: string) {
  const { data } = await apiClient.post<GameList>(`/lists/${listId}/duplicate`)
  return data
}

export async function likeList(listId: string) {
  const { data } = await apiClient.post<GameList>(`/lists/${listId}/like`)
  return data
}

export async function unlikeList(listId: string) {
  await apiClient.delete(`/lists/${listId}/like`)
}

export async function uploadListCover(listId: string, file: File) {
  const formData = new FormData()
  formData.append('file', file)

  const { data } = await apiClient.post<GameList>(`/lists/${listId}/cover`, formData, {
    transformRequest: [
      (body, headers) => {
        if (body instanceof FormData) {
          delete headers['Content-Type']
        }
        return body
      },
    ],
  })
  return data
}
