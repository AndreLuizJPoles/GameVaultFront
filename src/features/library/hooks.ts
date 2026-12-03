import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  deleteLibraryEntry,
  exportLibrary,
  getLibrary,
  patchLibraryFavorite,
  upsertLibraryEntry,
} from './api'
import { gameKeys } from '@/features/games/hooks'
import type { LibraryStatus, UpsertLibraryPayload } from '@/shared/api/types'

export const libraryKeys = {
  all: ['library'] as const,
  list: (status?: LibraryStatus | '', page = 1) =>
    ['library', 'list', status ?? 'all', page] as const,
}

export function useLibrary(status?: LibraryStatus | '', page = 1) {
  return useQuery({
    queryKey: libraryKeys.list(status, page),
    queryFn: () => getLibrary({ status, page }),
    staleTime: 1000 * 30,
  })
}

export function useUpsertLibrary(gameId: string, slug?: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (payload: UpsertLibraryPayload) => upsertLibraryEntry(gameId, payload),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: libraryKeys.all })
      if (slug) await queryClient.invalidateQueries({ queryKey: gameKeys.detail(slug) })
    },
  })
}

export function useToggleFavorite(gameId: string, slug?: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({
      isFavorite,
      currentStatus,
    }: {
      isFavorite: boolean
      currentStatus?: LibraryStatus
    }) => patchLibraryFavorite(gameId, isFavorite, currentStatus),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: libraryKeys.all })
      if (slug) await queryClient.invalidateQueries({ queryKey: gameKeys.detail(slug) })
    },
  })
}

export function useDeleteLibrary(gameId: string, slug?: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: () => deleteLibraryEntry(gameId),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: libraryKeys.all })
      if (slug) await queryClient.invalidateQueries({ queryKey: gameKeys.detail(slug) })
    },
  })
}

export function useExportLibrary() {
  return useMutation({
    mutationFn: exportLibrary,
  })
}
