import { Sparkles } from 'lucide-react'
import { Link } from 'react-router-dom'
import { normalizeRecommendationItem } from '@/features/recommendations/api'
import { useMyRecommendations } from '@/features/recommendations/hooks'
import { getApiErrorMessage } from '@/shared/api/client'
import { GameCover } from '@/shared/components/GameCover'
import { GameGridSkeleton } from '@/shared/components/skeletons'

interface RecommendationsSectionProps {
  showHeadingLink?: boolean
  compact?: boolean
}

export function RecommendationsSection({
  showHeadingLink = false,
  compact = false,
}: RecommendationsSectionProps) {
  const query = useMyRecommendations()
  const items = (query.data?.results ?? [])
    .map((item) => normalizeRecommendationItem(item))
    .filter((item): item is NonNullable<typeof item> => item != null)

  return (
    <section className="space-y-4" aria-labelledby="recommendations-heading">
      <div className="flex items-end justify-between gap-3">
        <div className="space-y-1">
          <p className="inline-flex items-center gap-1.5 text-sm font-medium uppercase tracking-[0.14em] text-gv-violet">
            <Sparkles className="h-3.5 w-3.5" aria-hidden />
            Personalizado
          </p>
          <h2
            id="recommendations-heading"
            className="font-display text-xl font-semibold text-gv-text md:text-2xl"
          >
            Para você
          </h2>
        </div>
        {showHeadingLink ? (
          <Link to="/recomendacoes" className="text-sm text-gv-accent hover:underline">
            Ver tudo
          </Link>
        ) : null}
      </div>

      {query.isLoading ? <GameGridSkeleton count={compact ? 4 : 5} /> : null}

      {query.isError ? (
        <p
          className="rounded-xl border border-gv-danger/30 bg-gv-danger/10 px-4 py-3 text-sm text-gv-danger"
          role="alert"
        >
          {getApiErrorMessage(
            query.error,
            'Não foi possível carregar as recomendações.',
          )}
        </p>
      ) : null}

      {!query.isLoading && !query.isError && items.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-gv-border bg-gv-surface/50 px-6 py-10 text-center">
          <p className="font-display text-base font-semibold text-gv-text">
            Sem recomendações ainda
          </p>
          <p className="mx-auto mt-2 max-w-md text-sm text-gv-muted">
            Avalie jogos e marque favoritos para receber sugestões com base no seu gosto.
          </p>
        </div>
      ) : null}

      {items.length > 0 ? (
        <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
          {items.map(({ game, reason }) => (
            <li key={game.slug} className="space-y-2">
              <GameCover game={game} />
              <span className="inline-flex max-w-full truncate rounded-full border border-gv-border bg-gv-elevated px-2.5 py-1 text-[11px] font-medium text-gv-accent">
                {reason}
              </span>
            </li>
          ))}
        </ul>
      ) : null}
    </section>
  )
}
