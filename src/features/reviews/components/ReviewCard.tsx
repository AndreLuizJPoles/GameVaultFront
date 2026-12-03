import { useState } from 'react'
import {
  Bookmark,
  Heart,
  MessageCircle,
  Paperclip,
  Trash2,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import type { Review } from '@/shared/api/types'
import { SpoilerText } from '@/shared/components/SpoilerText'
import { UserAvatar } from '@/shared/components/UserAvatar'
import { getApiErrorMessage } from '@/shared/api/client'
import {
  useCreateComment,
  useDeleteAttachment,
  useDeleteComment,
  useReviewComments,
  useToggleReviewLike,
  useToggleReviewSave,
  useUploadAttachment,
} from '@/features/reviews/hooks'
import axios from 'axios'
import {
  getAuthorDisplayName,
  getCommentAuthor,
  getReviewAuthor,
  isReviewLiked,
  isReviewSaved,
} from '@/shared/lib/content'

interface ReviewCardProps {
  review: Review
  currentUserId?: string
  gameId?: string
  onEdit?: (review: Review) => void
  onDelete?: (reviewId: string) => void
}

export function ReviewCard({
  review,
  currentUserId,
  gameId,
  onEdit,
  onDelete,
}: ReviewCardProps) {
  const [showComments, setShowComments] = useState(false)
  const [commentBody, setCommentBody] = useState('')
  const [attachmentError, setAttachmentError] = useState<string | null>(null)

  const isOwner = Boolean(currentUserId && review.user_id === currentUserId)
  const author = getReviewAuthor(review)
  const authorName = getAuthorDisplayName(author)

  const likeMutation = useToggleReviewLike()
  const saveMutation = useToggleReviewSave()
  const commentsQuery = useReviewComments(review.id, showComments)
  const createComment = useCreateComment(review.id)
  const deleteComment = useDeleteComment(review.id)
  const uploadAttachment = useUploadAttachment(review.id, gameId)
  const deleteAttachment = useDeleteAttachment(review.id, gameId)

  const liked = isReviewLiked(review)
  const saved = isReviewSaved(review)

  const handleLike = () => {
    void likeMutation.mutateAsync({
      reviewId: review.id,
      isLiked: liked,
    })
  }

  const handleSave = () => {
    void saveMutation.mutateAsync({
      reviewId: review.id,
      isSaved: saved,
    })
  }

  const handleComment = async () => {
    const trimmed = commentBody.trim()
    if (!trimmed) return
    await createComment.mutateAsync({ body: trimmed })
    setCommentBody('')
  }

  const handleUpload = async (file: File | null) => {
    if (!file) return
    setAttachmentError(null)
    try {
      await uploadAttachment.mutateAsync(file)
    } catch (error) {
      if (axios.isAxiosError(error) && error.response?.status === 503) {
        setAttachmentError(
          'Armazenamento de anexos não está configurado no servidor. Tente novamente mais tarde.',
        )
        return
      }
      setAttachmentError(
        getApiErrorMessage(error, 'Não foi possível enviar o anexo.'),
      )
    }
  }

  const attachments = review.attachments ?? []
  const comments = commentsQuery.data?.results ?? []

  return (
    <article className="space-y-4 rounded-2xl border border-gv-border bg-gv-surface p-4">
      <header className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          {author?.username ? (
            <Link
              to={`/u/${author.username}`}
              className="inline-flex max-w-full items-center gap-2 text-sm font-medium text-gv-text hover:text-gv-accent"
            >
              <UserAvatar
                name={authorName}
                src={author.avatar_url}
                size="sm"
              />
              <span className="truncate">
                {authorName}
                <span className="ml-1 text-xs font-normal text-gv-muted">
                  @{author.username}
                </span>
              </span>
            </Link>
          ) : (
            <p className="truncate text-sm font-medium text-gv-text">{authorName}</p>
          )}
          {review.title ? (
            <h3 className="mt-1 font-display text-lg font-semibold text-gv-text">
              {review.title}
            </h3>
          ) : null}
        </div>
        {review.score != null ? (
          <span className="shrink-0 rounded-full border border-gv-accent/30 bg-gv-accent/10 px-2.5 py-1 font-display text-sm font-bold text-gv-accent">
            {Number(review.score).toFixed(1)}
          </span>
        ) : null}
      </header>

      <SpoilerText text={review.body} hasSpoilers={review.has_spoilers} />

      {attachments.length > 0 ? (
        <div className="flex flex-wrap gap-2">
          {attachments.map((attachment) => (
            <div
              key={attachment.id}
              className="relative overflow-hidden rounded-xl border border-gv-border bg-gv-elevated"
            >
              <img
                src={attachment.url}
                alt="Anexo da review"
                className="h-24 w-24 object-cover"
                loading="lazy"
              />
              {isOwner ? (
                <button
                  type="button"
                  onClick={() => void deleteAttachment.mutateAsync(attachment.id)}
                  className="absolute right-1 top-1 rounded-md bg-gv-bg/80 p-1 text-gv-danger"
                  aria-label="Remover anexo"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden />
                </button>
              ) : null}
            </div>
          ))}
        </div>
      ) : null}

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={handleLike}
          disabled={likeMutation.isPending}
          aria-pressed={liked}
          className={[
            'inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition disabled:opacity-50',
            liked
              ? 'border-gv-violet/40 bg-gv-violet/15 text-gv-violet'
              : 'border-gv-border text-gv-muted hover:text-gv-text',
          ].join(' ')}
        >
          <Heart className={`h-3.5 w-3.5 ${liked ? 'fill-current' : ''}`} aria-hidden />
          {review.likes_count ?? 0}
        </button>

        <button
          type="button"
          onClick={handleSave}
          disabled={saveMutation.isPending}
          aria-pressed={saved}
          className={[
            'inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition disabled:opacity-50',
            saved
              ? 'border-gv-accent/40 bg-gv-accent/15 text-gv-accent'
              : 'border-gv-border text-gv-muted hover:text-gv-text',
          ].join(' ')}
        >
          <Bookmark className={`h-3.5 w-3.5 ${saved ? 'fill-current' : ''}`} aria-hidden />
          Salvar
        </button>

        <button
          type="button"
          onClick={() => setShowComments((open) => !open)}
          aria-expanded={showComments}
          className="inline-flex items-center gap-1.5 rounded-full border border-gv-border px-3 py-1.5 text-xs font-medium text-gv-muted transition hover:text-gv-text"
        >
          <MessageCircle className="h-3.5 w-3.5" aria-hidden />
          {review.comments_count ?? comments.length}
        </button>

        {isOwner ? (
          <>
            <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-gv-border px-3 py-1.5 text-xs font-medium text-gv-muted transition hover:text-gv-text">
              <Paperclip className="h-3.5 w-3.5" aria-hidden />
              {uploadAttachment.isPending ? 'Enviando...' : 'Anexo'}
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif"
                className="sr-only"
                disabled={uploadAttachment.isPending}
                onChange={(event) => {
                  const file = event.target.files?.[0] ?? null
                  void handleUpload(file)
                  event.target.value = ''
                }}
              />
            </label>
            {onEdit ? (
              <button
                type="button"
                onClick={() => onEdit(review)}
                className="rounded-full border border-gv-border px-3 py-1.5 text-xs text-gv-muted hover:text-gv-text"
              >
                Editar
              </button>
            ) : null}
            {onDelete ? (
              <button
                type="button"
                onClick={() => onDelete(review.id)}
                className="rounded-full border border-gv-danger/30 px-3 py-1.5 text-xs text-gv-danger"
              >
                Excluir
              </button>
            ) : null}
          </>
        ) : null}
      </div>

      {attachmentError ? (
        <p className="text-xs text-gv-danger" role="alert">
          {attachmentError}
        </p>
      ) : null}

      {showComments ? (
        <div className="space-y-3 border-t border-gv-border pt-3">
          {commentsQuery.isLoading ? (
            <p className="text-xs text-gv-muted">Carregando comentários...</p>
          ) : null}

          {commentsQuery.isError ? (
            <p className="text-xs text-gv-danger" role="alert">
              {getApiErrorMessage(
                commentsQuery.error,
                'Não foi possível carregar os comentários.',
              )}
            </p>
          ) : null}

          {comments.length === 0 && !commentsQuery.isLoading ? (
            <p className="text-xs text-gv-muted">Nenhum comentário ainda.</p>
          ) : null}

          <ul className="space-y-2">
            {comments.map((comment) => {
              const commentAuthor = getCommentAuthor(comment)
              const commentAuthorName = getAuthorDisplayName(commentAuthor)
              const canDelete =
                currentUserId &&
                (comment.user_id === currentUserId || isOwner)

              return (
                <li
                  key={comment.id}
                  className="rounded-xl border border-gv-border/70 bg-gv-elevated/50 px-3 py-2"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      {commentAuthor?.username ? (
                        <Link
                          to={`/u/${commentAuthor.username}`}
                          className="text-xs font-medium text-gv-text hover:text-gv-accent"
                        >
                          {commentAuthorName}
                          <span className="ml-1 font-normal text-gv-muted">
                            @{commentAuthor.username}
                          </span>
                        </Link>
                      ) : (
                        <p className="text-xs font-medium text-gv-text">
                          {commentAuthorName}
                        </p>
                      )}
                      <p className="mt-1 whitespace-pre-wrap text-sm text-gv-muted">
                        {comment.body}
                      </p>
                    </div>
                    {canDelete ? (
                      <button
                        type="button"
                        onClick={() => void deleteComment.mutateAsync(comment.id)}
                        className="text-gv-muted hover:text-gv-danger"
                        aria-label="Excluir comentário"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden />
                      </button>
                    ) : null}
                  </div>
                </li>
              )
            })}
          </ul>

          <div className="flex gap-2">
            <input
              type="text"
              value={commentBody}
              onChange={(event) => setCommentBody(event.target.value)}
              placeholder="Escreva um comentário..."
              aria-label="Novo comentário"
              className="min-w-0 flex-1 rounded-xl border border-gv-border bg-gv-elevated px-3 py-2 text-sm outline-none focus:border-gv-accent/60"
              onKeyDown={(event) => {
                if (event.key === 'Enter') {
                  event.preventDefault()
                  void handleComment()
                }
              }}
            />
            <button
              type="button"
              disabled={!commentBody.trim() || createComment.isPending}
              onClick={() => void handleComment()}
              className="rounded-xl bg-gv-accent px-3 py-2 text-sm font-semibold text-gv-bg disabled:opacity-50"
            >
              Enviar
            </button>
          </div>

          {createComment.error ? (
            <p className="text-xs text-gv-danger" role="alert">
              {getApiErrorMessage(
                createComment.error,
                'Não foi possível publicar o comentário.',
              )}
            </p>
          ) : null}
        </div>
      ) : null}
    </article>
  )
}
