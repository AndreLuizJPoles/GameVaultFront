import { useMemo, useState } from 'react'
import { MessageSquareText } from 'lucide-react'
import { useCurrentUser } from '@/features/auth/hooks'
import {
  useDeleteReview,
  useGameReviews,
  useMyGameReview,
} from '@/features/reviews/hooks'
import { ReviewCard } from '@/features/reviews/components/ReviewCard'
import { ReviewForm } from '@/features/reviews/components/ReviewForm'
import { getApiErrorMessage } from '@/shared/api/client'
import type { Review } from '@/shared/api/types'

interface ReviewSectionProps {
  gameId: string
}

export function ReviewSection({ gameId }: ReviewSectionProps) {
  const { data: user } = useCurrentUser()
  const reviewsQuery = useGameReviews(gameId)
  const myReviewQuery = useMyGameReview(gameId, user?.id)
  const deleteMutation = useDeleteReview(gameId)
  const [editingReview, setEditingReview] = useState<Review | null>(null)

  const myReview = useMemo(() => {
    const fromMine = myReviewQuery.data?.results?.[0]
    if (fromMine) return fromMine
    return (
      reviewsQuery.data?.results?.find((review) => review.user_id === user?.id) ??
      null
    )
  }, [myReviewQuery.data, reviewsQuery.data, user?.id])

  const otherReviews = useMemo(() => {
    const results = reviewsQuery.data?.results ?? []
    if (!user?.id) return results
    return results.filter((review) => review.user_id !== user.id)
  }, [reviewsQuery.data, user?.id])

  const handleDelete = async (reviewId: string) => {
    const confirmed = window.confirm('Excluir esta review?')
    if (!confirmed) return
    await deleteMutation.mutateAsync(reviewId)
    if (editingReview?.id === reviewId) setEditingReview(null)
  }

  return (
    <section className="space-y-4">
      <div className="flex items-center gap-2">
        <MessageSquareText className="h-5 w-5 text-gv-violet" aria-hidden />
        <h2 className="font-display text-xl font-semibold text-gv-text">Reviews</h2>
      </div>

      {gameId ? (
        myReview && !editingReview ? (
          <div className="space-y-2">
            <p className="text-xs font-medium uppercase tracking-[0.12em] text-gv-muted">
              Sua review
            </p>
            <ReviewCard
              review={myReview}
              currentUserId={user?.id}
              gameId={gameId}
              onEdit={setEditingReview}
              onDelete={(id) => void handleDelete(id)}
            />
          </div>
        ) : (
          <ReviewForm
            gameId={gameId}
            existingReview={editingReview}
            onCancelEdit={editingReview ? () => setEditingReview(null) : undefined}
          />
        )
      ) : null}

      {reviewsQuery.isLoading ? (
        <p className="text-sm text-gv-muted">Carregando reviews...</p>
      ) : null}

      {reviewsQuery.isError ? (
        <p
          className="rounded-xl border border-gv-danger/30 bg-gv-danger/10 px-4 py-3 text-sm text-gv-danger"
          role="alert"
        >
          {getApiErrorMessage(
            reviewsQuery.error,
            'Não foi possível carregar as reviews deste jogo.',
          )}
        </p>
      ) : null}

      {!reviewsQuery.isLoading &&
      !reviewsQuery.isError &&
      otherReviews.length === 0 &&
      !myReview ? (
        <p className="rounded-2xl border border-dashed border-gv-border bg-gv-surface/40 px-4 py-8 text-center text-sm text-gv-muted">
          Ainda não há reviews para este jogo. Seja o primeiro.
        </p>
      ) : null}

      {otherReviews.length > 0 ? (
        <div className="space-y-3">
          <p className="text-xs font-medium uppercase tracking-[0.12em] text-gv-muted">
            Da comunidade
          </p>
          {otherReviews.map((review) => (
            <ReviewCard
              key={review.id}
              review={review}
              currentUserId={user?.id}
              gameId={gameId}
            />
          ))}
        </div>
      ) : null}
    </section>
  )
}
