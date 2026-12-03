import { useState } from 'react'
import { Medal, Star, Trophy } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useGameRankings, useMyRankings } from '@/features/rankings/hooks'
import { useGenres, usePlatforms } from '@/features/games/hooks'
import { getApiErrorMessage } from '@/shared/api/client'
import type { RankingItem } from '@/shared/api/types'
import { getRankingAverage, getRankingScore } from '@/shared/lib/content'
import { getGameImageUrl } from '@/shared/lib/games'

type TabKey = 'global' | 'mine'

function RankingCard({ item, index }: { item: RankingItem; index: number }) {
  const game = item.game
  const imageUrl = game ? getGameImageUrl(game) : null
  const score = getRankingScore(item)
  const average = getRankingAverage(item)
  const rank = item.rank ?? index + 1

  return (
    <li>
      <Link
        to={game?.slug ? `/jogo/${game.slug}` : '/explorar'}
        className="flex gap-3 rounded-2xl border border-gv-border bg-gv-surface p-3 transition hover:border-gv-accent/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gv-accent/40"
      >
        <div className="flex h-20 w-10 shrink-0 flex-col items-center justify-center">
          <span className="font-display text-xl font-bold text-gv-accent">
            #{rank}
          </span>
        </div>

        <div className="h-20 w-14 shrink-0 overflow-hidden rounded-lg bg-gv-elevated">
          {imageUrl ? (
            <img
              src={imageUrl}
              alt={game?.name ? `Capa de ${game.name}` : 'Capa'}
              className="h-full w-full object-cover"
              loading="lazy"
            />
          ) : null}
        </div>

        <div className="min-w-0 flex-1 space-y-1">
          <h3 className="truncate font-display text-base font-semibold text-gv-text">
            {game?.name ?? 'Jogo'}
          </h3>
          <div className="flex flex-wrap gap-x-3 gap-y-1 text-xs text-gv-muted">
            {score != null ? (
              <span className="inline-flex items-center gap-1 text-gv-accent">
                <Star className="h-3.5 w-3.5" aria-hidden />
                {score.toFixed(2)}
              </span>
            ) : null}
            {item.rating_count != null ? (
              <span>{item.rating_count} notas</span>
            ) : null}
            {average != null && item.bayesian_score != null ? (
              <span>média {average.toFixed(2)}</span>
            ) : null}
          </div>
        </div>
      </Link>
    </li>
  )
}

export function RankingsPage() {
  const [tab, setTab] = useState<TabKey>('global')
  const [genre, setGenre] = useState('')
  const [platform, setPlatform] = useState('')
  const [page, setPage] = useState(1)

  const genresQuery = useGenres()
  const platformsQuery = usePlatforms()
  const globalQuery = useGameRankings({
    genre: genre || undefined,
    platform: platform || undefined,
    page,
  })
  const mineQuery = useMyRankings(page)

  const activeQuery = tab === 'global' ? globalQuery : mineQuery
  const results = activeQuery.data?.results ?? []
  const bayesianM = globalQuery.data?.m ?? globalQuery.data?.meta?.m
  const globalMean =
    globalQuery.data?.global_mean ??
    globalQuery.data?.meta?.global_mean ??
    globalQuery.data?.meta?.C

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <section className="space-y-3">
        <p className="text-sm font-medium uppercase tracking-[0.14em] text-gv-violet">
          Notas locais
        </p>
        <h1 className="font-display text-3xl font-bold tracking-tight text-gv-text md:text-4xl">
          Rankings
        </h1>
        <p className="max-w-2xl text-sm text-gv-muted md:text-base">
          Ranking global com média bayesiana das notas da comunidade e a seção das suas notas.
        </p>
      </section>

      <div className="flex gap-2" role="tablist" aria-label="Tipo de ranking">
        {[
          { key: 'global' as const, label: 'Global', icon: Trophy },
          { key: 'mine' as const, label: 'Minhas notas', icon: Medal },
        ].map(({ key, label, icon: Icon }) => {
          const isActive = tab === key
          return (
            <button
              key={key}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => {
                setTab(key)
                setPage(1)
              }}
              className={[
                'inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-medium transition',
                isActive
                  ? 'border-gv-accent/40 bg-gv-accent/15 text-gv-accent'
                  : 'border-gv-border bg-gv-surface text-gv-muted hover:text-gv-text',
              ].join(' ')}
            >
              <Icon className="h-3.5 w-3.5" aria-hidden />
              {label}
            </button>
          )
        })}
      </div>

      {tab === 'global' ? (
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="space-y-1.5">
            <label htmlFor="rank-genre" className="text-xs font-medium text-gv-muted">
              Gênero
            </label>
            <select
              id="rank-genre"
              value={genre}
              onChange={(event) => {
                setGenre(event.target.value)
                setPage(1)
              }}
              className="w-full rounded-xl border border-gv-border bg-gv-surface px-3 py-2.5 text-sm outline-none focus:border-gv-accent/60"
            >
              <option value="">Todos</option>
              {(genresQuery.data ?? []).map((item) => (
                <option key={item.slug} value={item.slug}>
                  {item.name}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-1.5">
            <label htmlFor="rank-platform" className="text-xs font-medium text-gv-muted">
              Plataforma
            </label>
            <select
              id="rank-platform"
              value={platform}
              onChange={(event) => {
                setPlatform(event.target.value)
                setPage(1)
              }}
              className="w-full rounded-xl border border-gv-border bg-gv-surface px-3 py-2.5 text-sm outline-none focus:border-gv-accent/60"
            >
              <option value="">Todas</option>
              {(platformsQuery.data ?? []).map((item) => (
                <option key={item.slug} value={item.slug}>
                  {item.name}
                </option>
              ))}
            </select>
          </div>
        </div>
      ) : null}

      {tab === 'global' && (bayesianM != null || globalMean != null) ? (
        <p className="text-xs text-gv-muted">
          Bayesiano: m={bayesianM ?? '—'}, C=
          {typeof globalMean === 'number' ? Number(globalMean).toFixed(2) : '—'}
        </p>
      ) : null}

      {activeQuery.isLoading ? (
        <p className="text-sm text-gv-muted">Carregando rankings...</p>
      ) : null}

      {activeQuery.isError ? (
        <p
          className="rounded-xl border border-gv-danger/30 bg-gv-danger/10 px-4 py-3 text-sm text-gv-danger"
          role="alert"
        >
          {getApiErrorMessage(
            activeQuery.error,
            'Não foi possível carregar o ranking.',
          )}
        </p>
      ) : null}

      {!activeQuery.isLoading && !activeQuery.isError && results.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-gv-border bg-gv-surface/50 px-6 py-12 text-center">
          <Trophy className="mx-auto mb-3 h-8 w-8 text-gv-violet" aria-hidden />
          <p className="font-display text-lg font-semibold text-gv-text">
            Sem dados ainda
          </p>
          <p className="mx-auto mt-2 max-w-md text-sm text-gv-muted">
            {tab === 'mine'
              ? 'Avalie jogos para vê-los aqui.'
              : 'Quando houver notas suficientes, o ranking global aparece aqui.'}
          </p>
        </div>
      ) : null}

      {results.length > 0 ? (
        <ul className="space-y-3">
          {results.map((item, index) => (
            <RankingCard key={`${item.game_id}-${index}`} item={item} index={index} />
          ))}
        </ul>
      ) : null}

      {(() => {
        const pageSize = activeQuery.data?.page_size ?? 20
        const totalPages =
          activeQuery.data?.total_pages ??
          (typeof activeQuery.data?.count === 'number'
            ? Math.max(1, Math.ceil(activeQuery.data.count / pageSize))
            : 1)
        if (totalPages <= 1) return null
        return (
          <div className="flex items-center justify-center gap-3">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage((current) => Math.max(1, current - 1))}
              className="rounded-xl border border-gv-border px-3 py-2 text-sm text-gv-muted disabled:opacity-40"
            >
              Anterior
            </button>
            <span className="text-xs text-gv-muted">
              Página {page} de {totalPages}
            </span>
            <button
              type="button"
              disabled={page >= totalPages}
              onClick={() => setPage((current) => current + 1)}
              className="rounded-xl border border-gv-border px-3 py-2 text-sm text-gv-muted disabled:opacity-40"
            >
              Próxima
            </button>
          </div>
        )
      })()}
    </div>
  )
}
