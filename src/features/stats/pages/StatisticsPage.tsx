import { BarChart3, Clock3, ListMusic, MessageSquareText, Star } from 'lucide-react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { useMyStats } from '@/features/stats/hooks'
import { getApiErrorMessage } from '@/shared/api/client'
import {
  LIBRARY_STATUS_LABELS,
  LIBRARY_STATUS_VALUES,
} from '@/shared/lib/library-status'

const CHART_COLORS = [
  '#66c0f4',
  '#a78bfa',
  '#7fd99a',
  '#3d8fb8',
  '#f07178',
  '#e8edf4',
  '#8b95a5',
]

function formatAverage(value: number | null | undefined) {
  if (value == null || Number.isNaN(value)) return '—'
  return value.toFixed(1)
}

export function StatisticsPage() {
  const statsQuery = useMyStats()
  const stats = statsQuery.data

  const statusCounts = LIBRARY_STATUS_VALUES.map((status) => ({
    status,
    label: LIBRARY_STATUS_LABELS[status],
    count: stats?.library_by_status?.[status] ?? 0,
  }))

  const genreData = (stats?.genre_breakdown ?? []).map((item) => ({
    name: item.name || item.genre || item.slug || 'Outros',
    count: item.count,
  }))

  const libraryTotal = stats?.library_total ?? 0
  const ratingsCount = stats?.ratings_count ?? 0
  const ratingsAverage = stats?.ratings_average ?? stats?.rating_average ?? null
  const reviewsCount = stats?.reviews_count ?? 0
  const listsCount = stats?.lists_count ?? 0
  const hoursPlayed = stats?.hours_played ?? stats?.hours_played_sum ?? 0
  const isEmpty =
    !statsQuery.isLoading &&
    !statsQuery.isError &&
    libraryTotal === 0 &&
    ratingsCount === 0 &&
    reviewsCount === 0 &&
    listsCount === 0 &&
    hoursPlayed === 0 &&
    genreData.length === 0

  return (
    <div className="mx-auto max-w-6xl space-y-8">
      <section className="space-y-3">
        <p className="text-sm font-medium uppercase tracking-[0.14em] text-gv-violet">
          Panorama
        </p>
        <h1 className="font-display text-3xl font-bold tracking-tight text-gv-text md:text-4xl">
          Estatísticas
        </h1>
        <p className="max-w-2xl text-sm text-gv-muted md:text-base">
          Resumo da sua biblioteca, notas, reviews, listas e gêneros mais presentes.
        </p>
      </section>

      {statsQuery.isLoading ? (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, index) => (
            <div
              key={index}
              className="h-28 animate-pulse rounded-2xl border border-gv-border bg-gv-surface"
            />
          ))}
        </div>
      ) : null}

      {statsQuery.isError ? (
        <p
          className="rounded-xl border border-gv-danger/30 bg-gv-danger/10 px-4 py-3 text-sm text-gv-danger"
          role="alert"
        >
          {getApiErrorMessage(
            statsQuery.error,
            'Não foi possível carregar suas estatísticas.',
          )}
        </p>
      ) : null}

      {isEmpty ? (
        <div className="rounded-2xl border border-dashed border-gv-border bg-gv-surface/50 px-6 py-12 text-center">
          <BarChart3 className="mx-auto mb-3 h-8 w-8 text-gv-violet" aria-hidden />
          <p className="font-display text-lg font-semibold text-gv-text">
            Sem dados ainda
          </p>
          <p className="mx-auto mt-2 max-w-md text-sm text-gv-muted">
            Adicione jogos à biblioteca, dê notas e escreva reviews para ver seu panorama aqui.
          </p>
        </div>
      ) : null}

      {!statsQuery.isLoading && !statsQuery.isError && !isEmpty ? (
        <>
          <section aria-label="Indicadores principais" className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            <article className="rounded-2xl border border-gv-border bg-gv-surface p-4">
              <p className="text-xs font-medium uppercase tracking-wide text-gv-muted">
                Biblioteca
              </p>
              <p className="mt-2 font-display text-3xl font-bold text-gv-text">
                {libraryTotal}
              </p>
              <p className="mt-1 text-xs text-gv-muted">jogos no total</p>
            </article>

            <article className="rounded-2xl border border-gv-border bg-gv-surface p-4">
              <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-wide text-gv-muted">
                <Star className="h-3.5 w-3.5 text-gv-accent" aria-hidden />
                Notas
              </div>
              <p className="mt-2 font-display text-3xl font-bold text-gv-text">
                {formatAverage(ratingsAverage)}
              </p>
              <p className="mt-1 text-xs text-gv-muted">
                média · {ratingsCount} {ratingsCount === 1 ? 'nota' : 'notas'}
              </p>
            </article>

            <article className="rounded-2xl border border-gv-border bg-gv-surface p-4">
              <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-wide text-gv-muted">
                <MessageSquareText className="h-3.5 w-3.5 text-gv-violet" aria-hidden />
                Reviews
              </div>
              <p className="mt-2 font-display text-3xl font-bold text-gv-text">
                {reviewsCount}
              </p>
              <p className="mt-1 text-xs text-gv-muted">publicadas</p>
            </article>

            <article className="rounded-2xl border border-gv-border bg-gv-surface p-4">
              <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-wide text-gv-muted">
                <ListMusic className="h-3.5 w-3.5 text-gv-accent" aria-hidden />
                Listas
              </div>
              <p className="mt-2 font-display text-3xl font-bold text-gv-text">
                {listsCount}
              </p>
              <p className="mt-1 text-xs text-gv-muted">criadas</p>
            </article>

            <article className="rounded-2xl border border-gv-border bg-gv-surface p-4">
              <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-wide text-gv-muted">
                <Clock3 className="h-3.5 w-3.5 text-gv-success" aria-hidden />
                Horas
              </div>
              <p className="mt-2 font-display text-3xl font-bold text-gv-text">
                {hoursPlayed}
              </p>
              <p className="mt-1 text-xs text-gv-muted">jogadas somadas</p>
            </article>

            <article className="rounded-2xl border border-gv-border bg-gv-surface p-4">
              <p className="text-xs font-medium uppercase tracking-wide text-gv-muted">
                Rede
              </p>
              <p className="mt-2 font-display text-3xl font-bold text-gv-text">
                {stats?.followers_count ?? 0}
                <span className="mx-1 text-lg text-gv-muted">/</span>
                {stats?.following_count ?? 0}
              </p>
              <p className="mt-1 text-xs text-gv-muted">seguidores / seguindo</p>
            </article>
          </section>

          <section className="space-y-3" aria-label="Status da biblioteca">
            <h2 className="font-display text-xl font-semibold text-gv-text">
              Por status
            </h2>
            <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {statusCounts.map(({ status, label, count }) => (
                <li
                  key={status}
                  className="flex items-center justify-between rounded-xl border border-gv-border bg-gv-surface px-3 py-2.5"
                >
                  <span className="text-sm text-gv-muted">{label}</span>
                  <span className="font-display text-lg font-semibold text-gv-text">
                    {count}
                  </span>
                </li>
              ))}
            </ul>
          </section>

          <section className="space-y-3" aria-label="Distribuição por gênero">
            <h2 className="font-display text-xl font-semibold text-gv-text">
              Gêneros
            </h2>
            {genreData.length === 0 ? (
              <p className="rounded-xl border border-dashed border-gv-border bg-gv-surface/50 px-4 py-6 text-sm text-gv-muted">
                Ainda não há gêneros suficientes para montar o gráfico.
              </p>
            ) : (
              <div className="h-72 rounded-2xl border border-gv-border bg-gv-surface p-3 sm:p-4">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={genreData} margin={{ top: 8, right: 8, left: 0, bottom: 48 }}>
                    <CartesianGrid stroke="rgba(42,51,64,0.8)" vertical={false} />
                    <XAxis
                      dataKey="name"
                      tick={{ fill: '#8b95a5', fontSize: 11 }}
                      interval={0}
                      angle={-28}
                      textAnchor="end"
                      height={60}
                    />
                    <YAxis
                      allowDecimals={false}
                      tick={{ fill: '#8b95a5', fontSize: 11 }}
                      width={32}
                    />
                    <Tooltip
                      cursor={{ fill: 'rgba(102,192,244,0.08)' }}
                      contentStyle={{
                        background: '#202733',
                        border: '1px solid #2a3340',
                        borderRadius: 12,
                        color: '#e8edf4',
                      }}
                      labelStyle={{ color: '#e8edf4' }}
                      formatter={(value) => [`${value}`, 'Jogos']}
                    />
                    <Bar dataKey="count" radius={[8, 8, 0, 0]}>
                      {genreData.map((_, index) => (
                        <Cell
                          key={`genre-${index}`}
                          fill={CHART_COLORS[index % CHART_COLORS.length]}
                        />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </section>
        </>
      ) : null}
    </div>
  )
}
