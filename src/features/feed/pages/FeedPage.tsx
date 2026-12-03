import { Rss } from 'lucide-react'
import { Link } from 'react-router-dom'
import { ActivityCard } from '@/features/feed/components/ActivityCard'
import { useFeed } from '@/features/feed/hooks'
import { getApiErrorMessage } from '@/shared/api/client'

export function FeedPage() {
  const feedQuery = useFeed(1)
  const activities = feedQuery.data?.results ?? []

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <section className="space-y-3">
        <p className="text-sm font-medium uppercase tracking-[0.14em] text-gv-violet">
          Social
        </p>
        <h1 className="font-display text-3xl font-bold tracking-tight text-gv-text md:text-4xl">
          Feed
        </h1>
        <p className="max-w-2xl text-sm text-gv-muted md:text-base">
          Atividades de quem você segue: reviews, notas, listas, biblioteca e follows.
        </p>
      </section>

      {feedQuery.isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, index) => (
            <div
              key={index}
              className="h-24 animate-pulse rounded-2xl border border-gv-border bg-gv-surface"
            />
          ))}
        </div>
      ) : null}

      {feedQuery.isError ? (
        <p
          className="rounded-xl border border-gv-danger/30 bg-gv-danger/10 px-4 py-3 text-sm text-gv-danger"
          role="alert"
        >
          {getApiErrorMessage(
            feedQuery.error,
            'Não foi possível carregar o feed.',
          )}
        </p>
      ) : null}

      {!feedQuery.isLoading && !feedQuery.isError && activities.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-gv-border bg-gv-surface/50 px-6 py-12 text-center">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-gv-elevated text-gv-violet">
            <Rss className="h-6 w-6" aria-hidden />
          </div>
          <p className="font-display text-lg font-semibold text-gv-text">
            Feed quieto por aqui
          </p>
          <p className="mx-auto mt-2 max-w-md text-sm text-gv-muted">
            Siga outros jogadores para ver reviews, notas e listas em tempo quase real.
          </p>
          <Link
            to="/explorar"
            className="mt-4 inline-flex rounded-xl bg-gv-accent px-4 py-2.5 text-sm font-semibold text-gv-bg"
          >
            Explorar catálogo
          </Link>
        </div>
      ) : null}

      <div className="space-y-3">
        {activities.map((activity) => (
          <ActivityCard key={activity.id} activity={activity} />
        ))}
      </div>
    </div>
  )
}
