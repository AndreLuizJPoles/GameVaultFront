import { useMutation, useQueryClient } from '@tanstack/react-query'
import { deleteRating, upsertRating } from './api'
import { gameKeys } from '@/features/games/hooks'
import { libraryKeys } from '@/features/library/hooks'
import type { UpsertRatingPayload } from '@/shared/api/types'

export function useUpsertRating(gameId: string, slug?: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (payload: UpsertRatingPayload) => upsertRating(gameId, payload),
    onSuccess: async () => {
      if (slug) {
        await queryClient.invalidateQueries({ queryKey: gameKeys.detail(slug) })
        await queryClient.invalidateQueries({ queryKey: gameKeys.ratingSummary(slug) })
      }
      await queryClient.invalidateQueries({ queryKey: libraryKeys.all })
    },
  })
}

export function useDeleteRating(gameId: string, slug?: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: () => deleteRating(gameId),
    onSuccess: async () => {
      if (slug) {
        await queryClient.invalidateQueries({ queryKey: gameKeys.detail(slug) })
        await queryClient.invalidateQueries({ queryKey: gameKeys.ratingSummary(slug) })
      }
    },
  })
}
