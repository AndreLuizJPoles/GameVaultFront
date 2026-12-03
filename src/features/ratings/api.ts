import { apiClient } from '@/shared/api/client'
import type { Rating, UpsertRatingPayload } from '@/shared/api/types'

export async function getMyRating(gameId: string) {
  const { data } = await apiClient.get<Rating>(`/ratings/${gameId}`)
  return data
}

export async function upsertRating(gameId: string, payload: UpsertRatingPayload) {
  const { data } = await apiClient.put<Rating>(`/ratings/${gameId}`, payload)
  return data
}

export async function deleteRating(gameId: string) {
  await apiClient.delete(`/ratings/${gameId}`)
}
