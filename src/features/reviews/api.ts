import { apiClient } from '@/shared/api/client'
import type {
  CreateCommentPayload,
  CreateReviewPayload,
  PaginatedComments,
  PaginatedReviews,
  Review,
  ReviewAttachment,
  ReviewComment,
  UpdateReviewPayload,
} from '@/shared/api/types'

function normalizeReviews(
  data: PaginatedReviews | Review[],
): PaginatedReviews {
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

function normalizeComments(
  data: PaginatedComments | ReviewComment[],
): PaginatedComments {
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

export async function listReviews(params: {
  game_id?: string
  user_id?: string
  page?: number
} = {}) {
  const { data } = await apiClient.get<PaginatedReviews | Review[]>('/reviews', {
    params: {
      game_id: params.game_id || undefined,
      user_id: params.user_id || undefined,
      page: params.page ?? 1,
    },
  })
  return normalizeReviews(data)
}

export async function getReview(reviewId: string) {
  const { data } = await apiClient.get<Review>(`/reviews/${reviewId}`)
  return data
}

export async function createReview(payload: CreateReviewPayload) {
  const { data } = await apiClient.post<Review>('/reviews', payload)
  return data
}

export async function updateReview(reviewId: string, payload: UpdateReviewPayload) {
  const { data } = await apiClient.patch<Review>(`/reviews/${reviewId}`, payload)
  return data
}

export async function deleteReview(reviewId: string) {
  await apiClient.delete(`/reviews/${reviewId}`)
}

export async function likeReview(reviewId: string) {
  const { data } = await apiClient.post<Review>(`/reviews/${reviewId}/like`)
  return data
}

export async function unlikeReview(reviewId: string) {
  await apiClient.delete(`/reviews/${reviewId}/like`)
}

export async function saveReview(reviewId: string) {
  const { data } = await apiClient.post<Review>(`/reviews/${reviewId}/save`)
  return data
}

export async function unsaveReview(reviewId: string) {
  await apiClient.delete(`/reviews/${reviewId}/save`)
}

export async function listReviewComments(reviewId: string, page = 1) {
  const { data } = await apiClient.get<PaginatedComments | ReviewComment[]>(
    `/reviews/${reviewId}/comments`,
    { params: { page } },
  )
  return normalizeComments(data)
}

export async function createReviewComment(
  reviewId: string,
  payload: CreateCommentPayload,
) {
  const { data } = await apiClient.post<ReviewComment>(
    `/reviews/${reviewId}/comments`,
    payload,
  )
  return data
}

export async function deleteReviewComment(reviewId: string, commentId: string) {
  await apiClient.delete(`/reviews/${reviewId}/comments/${commentId}`)
}

export async function uploadReviewAttachment(reviewId: string, file: File) {
  const formData = new FormData()
  formData.append('file', file)

  const { data } = await apiClient.post<ReviewAttachment>(
    `/reviews/${reviewId}/attachments`,
    formData,
    {
      transformRequest: [
        (body, headers) => {
          if (body instanceof FormData) {
            delete headers['Content-Type']
          }
          return body
        },
      ],
    },
  )
  return data
}

export async function deleteReviewAttachment(reviewId: string, attachmentId: string) {
  await apiClient.delete(`/reviews/${reviewId}/attachments/${attachmentId}`)
}
