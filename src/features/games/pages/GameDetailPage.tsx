import { useEffect, useMemo, useState } from 'react'
import { Heart, Star } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import { useGameDetail, useGameRatingSummary } from '@/features/games/hooks'
import { useToggleFavorite, useUpsertLibrary } from '@/features/library/hooks'
import { AddToListDropdown } from '@/features/lists/components/AddToListDropdown'
import { useUpsertRating } from '@/features/ratings/hooks'
import { ReviewSection } from '@/features/reviews/components/ReviewSection'
import { getApiErrorMessage } from '@/shared/api/client'
import type { LibraryStatus, Rating } from '@/shared/api/types'
import { ScoreDial } from '@/shared/components/ScoreDial'
import { StatusChip } from '@/shared/components/StatusChip'
import { RawgAttribution } from '@/shared/components/RawgAttribution'
import { GameDetailSkeleton } from '@/shared/components/skeletons'
import { getGameImageUrl, getGameReleaseDate, stripHtml } from '@/shared/lib/games'
import {
  LIBRARY_STATUS_LABELS,
  LIBRARY_STATUS_VALUES,
} from '@/shared/lib/library-status'

function resolveMyScore(myRating: number | Rating | null | undefined) {
  if (myRating == null) return null
  if (typeof myRating === 'number') return myRating
  return myRating.score
}

export function GameDetailPage() {
  const { slug = '' } = useParams()
  const detailQuery = useGameDetail(slug)
  const summaryQuery = useGameRatingSummary(slug, Boolean(slug))
  const game = detailQuery.data

  const gameId = game?.id != null ? String(game.id) : ''
  const currentScore = resolveMyScore(game?.my_rating)
  const [localScore, setLocalScore] = useState<number | null>(null)
  const scoreValue = localScore ?? currentScore

  const libraryEntry = game?.library_entry ?? null
  const [status, setStatus] = useState<LibraryStatus | ''>('')
  const effectiveStatus = status || libraryEntry?.status || ''
  const isFavorite = libraryEntry?.is_favorite ?? game?.is_favorite ?? false

  useEffect(() => {
    setLocalScore(null)
    setStatus('')
  }, [slug])

  const ratingMutation = useUpsertRating(gameId, slug)
  const libraryMutation = useUpsertLibrary(gameId, slug)
  const favoriteMutation = useToggleFavorite(gameId, slug)

  const description = useMemo(() => {
    if (!game?.description) return null
    return stripHtml(game.description)
  }, [game?.description])

  const releaseLabel = game ? getGameReleaseDate(game) : null
  const heroImage = game ? getGameImageUrl(game) : null

  const handleSaveRating = async () => {
    if (!gameId || scoreValue == null) return
    setLocalScore(scoreValue)
    await ratingMutation.mutateAsync({ score: scoreValue })
  }

  const handleStatusChange = async (nextStatus: LibraryStatus) => {
    if (!gameId) return
    setStatus(nextStatus)
    await libraryMutation.mutateAsync({
      status: nextStatus,
      is_favorite: isFavorite,
      notes: libraryEntry?.notes ?? undefined,
      hours_played: libraryEntry?.hours_played ?? undefined,
    })
  }

  const handleToggleFavorite = async () => {
    if (!gameId) return
    await favoriteMutation.mutateAsync({
      isFavorite: !isFavorite,
      currentStatus: effectiveStatus ? effectiveStatus : undefined,
    })
  }

  if (detailQuery.isLoading) {
    return (
      <div className="mx-auto max-w-5xl">
        <GameDetailSkeleton />
      </div>
    )
  }

  if (detailQuery.isError || !game) {
    return (
      <div className="mx-auto max-w-3xl space-y-4">
        <p
          className="rounded-xl border border-gv-danger/30 bg-gv-danger/10 px-4 py-3 text-sm text-gv-danger"
          role="alert"
        >
          {getApiErrorMessage(detailQuery.error, 'Não foi possível carregar este jogo.')}
        </p>
        <Link to="/explorar" className="text-sm text-gv-accent hover:underline">
          Voltar para Explorar
        </Link>
      </div>
    )
  }

  const actionDisabled = !gameId
  const mutationError =
    ratingMutation.error || libraryMutation.error || favoriteMutation.error

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <section className="relative overflow-hidden rounded-3xl border border-gv-border">
        <div className="absolute inset-0 bg-gv-elevated">
          {heroImage ? (
            <img
              src={heroImage}
              alt=""
              className="h-full w-full object-cover opacity-40"
            />
          ) : null}
          <div className="absolute inset-0 bg-gradient-to-t from-gv-bg via-gv-bg/80 to-gv-bg/30" />
        </div>

        <div className="relative space-y-4 px-5 py-10 md:px-8 md:py-14">
          <Link to="/explorar" className="text-sm text-gv-accent hover:underline">
            ← Explorar
          </Link>
          <h1 className="max-w-3xl font-display text-3xl font-bold tracking-tight text-gv-text md:text-5xl">
            {game.name}
          </h1>

          <div className="flex flex-wrap items-center gap-2 text-sm text-gv-muted">
            {releaseLabel ? (
              <span>
                Lançamento:{' '}
                <span className="text-gv-text">
                  {new Date(releaseLabel).toLocaleDateString('pt-BR')}
                </span>
              </span>
            ) : null}
            {game.metacritic != null ? (
              <span className="rounded-full border border-gv-accent/30 bg-gv-accent/10 px-2.5 py-0.5 text-gv-accent">
                Metacritic externo: {game.metacritic}
              </span>
            ) : null}
            {summaryQuery.data && summaryQuery.data.count > 0 ? (
              <span className="inline-flex items-center gap-1 rounded-full border border-gv-violet/30 bg-gv-violet/10 px-2.5 py-0.5 text-gv-violet">
                <Star className="h-3.5 w-3.5" aria-hidden />
                Média local: {summaryQuery.data.average?.toFixed(1) ?? '—'} (
                {summaryQuery.data.count})
              </span>
            ) : null}
            {effectiveStatus ? <StatusChip status={effectiveStatus as LibraryStatus} /> : null}
          </div>

          <div className="flex flex-wrap gap-2">
            {(game.genres ?? []).map((genre) => (
              <span
                key={genre.slug}
                className="rounded-full border border-gv-border bg-gv-surface/80 px-2.5 py-1 text-xs text-gv-muted"
              >
                {genre.name}
              </span>
            ))}
          </div>

          <div className="flex flex-wrap gap-2">
            {(game.platforms ?? []).map((platform) => (
              <span
                key={platform.slug}
                className="rounded-full bg-gv-elevated/80 px-2.5 py-1 text-xs text-gv-text"
              >
                {platform.name}
              </span>
            ))}
          </div>
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_300px]">
        <section className="space-y-3 rounded-2xl border border-gv-border bg-gv-surface p-5">
          <h2 className="font-display text-lg font-semibold text-gv-text">Sobre o jogo</h2>
          {description ? (
            <p className="whitespace-pre-wrap text-sm leading-relaxed text-gv-muted">
              {description}
            </p>
          ) : (
            <p className="text-sm text-gv-muted">Sem descrição disponível.</p>
          )}
        </section>

        <aside className="space-y-4">
          {actionDisabled ? (
            <p className="rounded-xl border border-gv-border bg-gv-surface px-4 py-3 text-sm text-gv-muted">
              Este jogo ainda não tem ID local. Abra o detalhe novamente depois que a API sincronizar
              para avaliar e adicionar à biblioteca.
            </p>
          ) : null}

          <ScoreDial
            value={scoreValue}
            onChange={setLocalScore}
            disabled={actionDisabled || ratingMutation.isPending}
          />

          <button
            type="button"
            disabled={actionDisabled || scoreValue == null || ratingMutation.isPending}
            onClick={() => void handleSaveRating()}
            className="w-full rounded-xl bg-gv-accent px-4 py-2.5 text-sm font-semibold text-gv-bg transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {ratingMutation.isPending ? 'Salvando nota...' : 'Salvar nota'}
          </button>

          <div className="space-y-2 rounded-2xl border border-gv-border bg-gv-surface p-4">
            <label htmlFor="library-status" className="text-sm font-medium text-gv-text">
              Status na biblioteca
            </label>
            <select
              id="library-status"
              value={effectiveStatus}
              disabled={actionDisabled || libraryMutation.isPending}
              onChange={(event) => {
                const next = event.target.value as LibraryStatus
                if (!next) return
                void handleStatusChange(next)
              }}
              className="w-full rounded-xl border border-gv-border bg-gv-elevated px-3 py-2.5 text-sm outline-none focus:border-gv-accent/60 disabled:opacity-50"
            >
              <option value="">Selecionar status</option>
              {LIBRARY_STATUS_VALUES.map((value) => (
                <option key={value} value={value}>
                  {LIBRARY_STATUS_LABELS[value]}
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            disabled={actionDisabled || favoriteMutation.isPending}
            onClick={() => void handleToggleFavorite()}
            aria-pressed={isFavorite}
            className={[
              'flex w-full items-center justify-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-medium transition disabled:opacity-50',
              isFavorite
                ? 'border-gv-violet/40 bg-gv-violet/15 text-gv-violet'
                : 'border-gv-border bg-gv-surface text-gv-text hover:border-gv-violet/40',
            ].join(' ')}
          >
            <Heart className={`h-4 w-4 ${isFavorite ? 'fill-current' : ''}`} aria-hidden />
            {isFavorite ? 'Favorito' : 'Favoritar'}
          </button>

          <AddToListDropdown gameId={gameId} disabled={actionDisabled} />

          {mutationError ? (
            <p className="text-sm text-gv-danger" role="alert">
              {getApiErrorMessage(mutationError, 'Não foi possível salvar suas alterações.')}
            </p>
          ) : null}
        </aside>
      </div>

      {gameId ? <ReviewSection gameId={gameId} /> : null}

      <RawgAttribution />
    </div>
  )
}
