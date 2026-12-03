import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  createReview,
  createReviewComment,
  deleteReview,
  deleteReviewAttachment,
  deleteReviewComment,
  likeReview,
  listReviewComments,
  listReviews,
  saveReview,
  unlikeReview,
  unsaveReview,
  updateReview,
  uploadReviewAttachment,
} from './api'
import type {
  CreateCommentPayload,
  CreateReviewPayload,
  UpdateReviewPayload,
} from '@/shared/api/types'

export const reviewKeys = {
  all: ['reviews'] as const,
  list: (params: { game_id?: string; user_id?: string; page?: number }) =>
    ['reviews', 'list', params] as const,
  detail: (id: string) => ['reviews', 'detail', id] as const,
  comments: (id: string) => ['reviews', 'comments', id] as const,
}

export function useGameReviews(gameId: string, page = 1) {
  return useQuery({
    queryKey: reviewKeys.list({ game_id: gameId, page }),
    queryFn: () => listReviews({ game_id: gameId, page }),
    enabled: Boolean(gameId),
    staleTime: 1000 * 30,
  })
}

export function useMyGameReview(gameId: string, userId?: string) {
  return useQuery({
    queryKey: reviewKeys.list({ game_id: gameId, user_id: userId, page: 1 }),
    queryFn: () => listReviews({ game_id: gameId, user_id: userId, page: 1 }),
    enabled: Boolean(gameId) && Boolean(userId),
    staleTime: 1000 * 30,
  })
}

export function useReviewComments(reviewId: string, enabled = true) {
  return useQuery({
    queryKey: reviewKeys.comments(reviewId),
    queryFn: () => listReviewComments(reviewId),
    enabled: Boolean(reviewId) && enabled,
    staleTime: 1000 * 20,
  })
}

function invalidateReviewQueries(
  queryClient: ReturnType<typeof useQueryClient>,
  gameId?: string,
  reviewId?: string,
) {
  return Promise.all([
    queryClient.invalidateQueries({ queryKey: reviewKeys.all }),
    gameId
      ? queryClient.invalidateQueries({
          queryKey: ['reviews', 'list'],
        })
      : Promise.resolve(),
    reviewId
      ? queryClient.invalidateQueries({ queryKey: reviewKeys.comments(reviewId) })
      : Promise.resolve(),
  ])
}

export function useCreateReview(gameId: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (payload: CreateReviewPayload) => createReview(payload),
    onSuccess: async () => {
      await invalidateReviewQueries(queryClient, gameId)
    },
  })
}

export function useUpdateReview(gameId: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({
      reviewId,
      payload,
    }: {
      reviewId: string
      payload: UpdateReviewPayload
    }) => updateReview(reviewId, payload),
    onSuccess: async () => {
      await invalidateReviewQueries(queryClient, gameId)
    },
  })
}

export function useDeleteReview(gameId: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (reviewId: string) => deleteReview(reviewId),
    onSuccess: async () => {
      await invalidateReviewQueries(queryClient, gameId)
    },
  })
}

export function useToggleReviewLike() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({
      reviewId,
      isLiked,
    }: {
      reviewId: string
      isLiked: boolean
    }) => {
      if (isLiked) return unlikeReview(reviewId)
      return likeReview(reviewId)
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: reviewKeys.all })
    },
  })
}

export function useToggleReviewSave() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({
      reviewId,
      isSaved,
    }: {
      reviewId: string
      isSaved: boolean
    }) => {
      if (isSaved) return unsaveReview(reviewId)
      return saveReview(reviewId)
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: reviewKeys.all })
    },
  })
}

export function useCreateComment(reviewId: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (payload: CreateCommentPayload) =>
      createReviewComment(reviewId, payload),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: reviewKeys.comments(reviewId) })
      await queryClient.invalidateQueries({ queryKey: reviewKeys.all })
    },
  })
}

export function useDeleteComment(reviewId: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (commentId: string) => deleteReviewComment(reviewId, commentId),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: reviewKeys.comments(reviewId) })
      await queryClient.invalidateQueries({ queryKey: reviewKeys.all })
    },
  })
}

export function useUploadAttachment(reviewId: string, gameId?: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (file: File) => uploadReviewAttachment(reviewId, file),
    onSuccess: async () => {
      await invalidateReviewQueries(queryClient, gameId, reviewId)
    },
  })
}

export function useDeleteAttachment(reviewId: string, gameId?: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (attachmentId: string) =>
      deleteReviewAttachment(reviewId, attachmentId),
    onSuccess: async () => {
      await invalidateReviewQueries(queryClient, gameId, reviewId)
    },
  })
}
