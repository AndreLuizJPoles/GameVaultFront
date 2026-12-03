import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  addGameToList,
  createList,
  deleteList,
  duplicateList,
  getList,
  likeList,
  listLists,
  removeGameFromList,
  reorderListGames,
  unlikeList,
  updateList,
  uploadListCover,
} from './api'
import type {
  AddListGamePayload,
  CreateListPayload,
  ListPrivacy,
  ReorderListGamesPayload,
  UpdateListPayload,
} from '@/shared/api/types'

export const listKeys = {
  all: ['lists'] as const,
  mine: (page = 1) => ['lists', 'mine', page] as const,
  discover: (page = 1) => ['lists', 'discover', page] as const,
  detail: (id: string) => ['lists', 'detail', id] as const,
  byUser: (userId: string, page = 1) => ['lists', 'user', userId, page] as const,
}

export function useMyLists(userId?: string, page = 1) {
  return useQuery({
    queryKey: listKeys.mine(page),
    queryFn: () => listLists({ user_id: userId, page }),
    enabled: Boolean(userId),
    staleTime: 1000 * 30,
  })
}

export function useDiscoverLists(page = 1) {
  return useQuery({
    queryKey: listKeys.discover(page),
    queryFn: () => listLists({ privacy: 'public', page }),
    staleTime: 1000 * 60,
  })
}

export function useListDetail(listId: string) {
  return useQuery({
    queryKey: listKeys.detail(listId),
    queryFn: () => getList(listId),
    enabled: Boolean(listId),
    staleTime: 1000 * 20,
  })
}

export function useUserLists(userId?: string, page = 1) {
  return useQuery({
    queryKey: listKeys.byUser(userId ?? '', page),
    queryFn: () => listLists({ user_id: userId, page }),
    enabled: Boolean(userId),
    staleTime: 1000 * 30,
  })
}

export function useCreateList() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (payload: CreateListPayload) => createList(payload),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: listKeys.all })
    },
  })
}

export function useUpdateList(listId: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (payload: UpdateListPayload) => updateList(listId, payload),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: listKeys.detail(listId) })
      await queryClient.invalidateQueries({ queryKey: listKeys.all })
    },
  })
}

export function useDeleteList() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (listId: string) => deleteList(listId),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: listKeys.all })
    },
  })
}

export function useAddGameToList() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({
      listId,
      payload,
    }: {
      listId: string
      payload: AddListGamePayload
    }) => addGameToList(listId, payload),
    onSuccess: async (_data, variables) => {
      await queryClient.invalidateQueries({
        queryKey: listKeys.detail(variables.listId),
      })
      await queryClient.invalidateQueries({ queryKey: listKeys.all })
    },
  })
}

export function useRemoveGameFromList(listId: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (gameId: string) => removeGameFromList(listId, gameId),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: listKeys.detail(listId) })
      await queryClient.invalidateQueries({ queryKey: listKeys.all })
    },
  })
}

export function useReorderListGames(listId: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (payload: ReorderListGamesPayload) =>
      reorderListGames(listId, payload),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: listKeys.detail(listId) })
    },
  })
}

export function useDuplicateList() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (listId: string) => duplicateList(listId),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: listKeys.all })
    },
  })
}

export function useToggleListLike() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({
      listId,
      isLiked,
    }: {
      listId: string
      isLiked: boolean
    }) => {
      if (isLiked) return unlikeList(listId)
      return likeList(listId)
    },
    onSuccess: async (_data, variables) => {
      await queryClient.invalidateQueries({
        queryKey: listKeys.detail(variables.listId),
      })
      await queryClient.invalidateQueries({ queryKey: listKeys.all })
    },
  })
}

export function useUploadListCover(listId: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (file: File) => uploadListCover(listId, file),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: listKeys.detail(listId) })
      await queryClient.invalidateQueries({ queryKey: listKeys.all })
    },
  })
}

export type { ListPrivacy }
