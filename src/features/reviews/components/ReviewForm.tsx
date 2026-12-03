import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import type { Review } from '@/shared/api/types'
import { getApiErrorMessage } from '@/shared/api/client'
import { useCreateReview, useUpdateReview } from '@/features/reviews/hooks'

interface ReviewFormProps {
  gameId: string
  existingReview?: Review | null
  onCancelEdit?: () => void
}

export function ReviewForm({
  gameId,
  existingReview = null,
  onCancelEdit,
}: ReviewFormProps) {
  const [title, setTitle] = useState('')
  const [body, setBody] = useState('')
  const [score, setScore] = useState<string>('')
  const [hasSpoilers, setHasSpoilers] = useState(false)

  const createMutation = useCreateReview(gameId)
  const updateMutation = useUpdateReview(gameId)
  const isEditing = Boolean(existingReview)
  const isPending = createMutation.isPending || updateMutation.isPending
  const error = createMutation.error || updateMutation.error

  useEffect(() => {
    if (!existingReview) {
      setTitle('')
      setBody('')
      setScore('')
      setHasSpoilers(false)
      return
    }

    setTitle(existingReview.title ?? '')
    setBody(existingReview.body)
    setScore(
      existingReview.score != null ? String(existingReview.score) : '',
    )
    setHasSpoilers(existingReview.has_spoilers)
  }, [existingReview])

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault()
    const trimmedBody = body.trim()
    if (!trimmedBody || !gameId) return

    const parsedScore =
      score.trim() === '' ? null : Math.min(10, Math.max(0, Number(score)))

    if (isEditing && existingReview) {
      await updateMutation.mutateAsync({
        reviewId: existingReview.id,
        payload: {
          title: title.trim() || null,
          body: trimmedBody,
          score: Number.isFinite(parsedScore) ? parsedScore : null,
          has_spoilers: hasSpoilers,
        },
      })
      onCancelEdit?.()
      return
    }

    await createMutation.mutateAsync({
      game_id: gameId,
      title: title.trim() || null,
      body: trimmedBody,
      score: Number.isFinite(parsedScore) ? parsedScore : null,
      has_spoilers: hasSpoilers,
    })

    setTitle('')
    setBody('')
    setScore('')
    setHasSpoilers(false)
  }

  return (
    <form
      onSubmit={(event) => void handleSubmit(event)}
      className="space-y-3 rounded-2xl border border-gv-border bg-gv-surface p-4"
    >
      <div className="flex items-center justify-between gap-2">
        <h3 className="font-display text-base font-semibold text-gv-text">
          {isEditing ? 'Editar review' : 'Escrever review'}
        </h3>
        {isEditing && onCancelEdit ? (
          <button
            type="button"
            onClick={onCancelEdit}
            className="text-xs text-gv-muted hover:text-gv-text"
          >
            Cancelar
          </button>
        ) : null}
      </div>

      <div className="space-y-1.5">
        <label htmlFor="review-title" className="text-xs font-medium text-gv-muted">
          Título (opcional)
        </label>
        <input
          id="review-title"
          type="text"
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          maxLength={120}
          className="w-full rounded-xl border border-gv-border bg-gv-elevated px-3 py-2.5 text-sm outline-none focus:border-gv-accent/60"
          placeholder="Resumo em uma linha"
        />
      </div>

      <div className="space-y-1.5">
        <label htmlFor="review-body" className="text-xs font-medium text-gv-muted">
          Texto
        </label>
        <textarea
          id="review-body"
          value={body}
          onChange={(event) => setBody(event.target.value)}
          required
          rows={5}
          className="w-full resize-y rounded-xl border border-gv-border bg-gv-elevated px-3 py-2.5 text-sm outline-none focus:border-gv-accent/60"
          placeholder="O que você achou do jogo?"
        />
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-1.5">
          <label htmlFor="review-score" className="text-xs font-medium text-gv-muted">
            Nota (0–10)
          </label>
          <input
            id="review-score"
            type="number"
            min={0}
            max={10}
            step={0.5}
            value={score}
            onChange={(event) => setScore(event.target.value)}
            className="w-full rounded-xl border border-gv-border bg-gv-elevated px-3 py-2.5 text-sm outline-none focus:border-gv-accent/60"
            placeholder="Opcional"
          />
        </div>

        <label className="flex items-end gap-2 pb-2 text-sm text-gv-text">
          <input
            type="checkbox"
            checked={hasSpoilers}
            onChange={(event) => setHasSpoilers(event.target.checked)}
            className="h-4 w-4 accent-gv-accent"
          />
          Contém spoilers
        </label>
      </div>

      {error ? (
        <p className="text-sm text-gv-danger" role="alert">
          {getApiErrorMessage(
            error,
            isEditing
              ? 'Não foi possível atualizar a review.'
              : 'Não foi possível publicar a review. Você já pode ter uma neste jogo.',
          )}
        </p>
      ) : null}

      <button
        type="submit"
        disabled={!body.trim() || isPending}
        className="w-full rounded-xl bg-gv-accent px-4 py-2.5 text-sm font-semibold text-gv-bg transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {isPending
          ? 'Salvando...'
          : isEditing
            ? 'Salvar alterações'
            : 'Publicar review'}
      </button>
    </form>
  )
}
