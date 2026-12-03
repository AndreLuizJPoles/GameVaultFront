import { Link } from 'react-router-dom'
import { useCurrentUser } from '@/features/auth/hooks'
import { useDiscover } from '@/features/games/hooks'
import { RecommendationsSection } from '@/features/recommendations/components/RecommendationsSection'
import { getApiErrorMessage } from '@/shared/api/client'
import { GameCover } from '@/shared/components/GameCover'
import { RawgAttribution } from '@/shared/components/RawgAttribution'
import { GameGridSkeleton } from '@/shared/components/skeletons'

export function HomePage() {
  const { data: user } = useCurrentUser()
  const discoverQuery = useDiscover()

  const displayName =
    user?.profile?.display_name || user?.username || 'jogador'

  const sections = discoverQuery.data?.sections ?? []

  return (
    <div className="mx-auto max-w-6xl space-y-8">
      <section className="space-y-3">
        <p className="text-sm font-medium uppercase tracking-[0.14em] text-gv-violet">
          Bem-vindo
        </p>
        <h1 className="font-display text-3xl font-bold tracking-tight text-gv-text md:text-4xl">
          Olá, {displayName}
        </h1>
        <p className="max-w-2xl text-sm leading-relaxed text-gv-muted md:text-base">
          Descubra jogos em alta, lançamentos e os mais bem avaliados. Use a busca no topo para ir
          direto ao catálogo.
        </p>
        <div className="flex flex-wrap gap-3 pt-1">
          <Link
            to="/feed"
            className="rounded-xl bg-gv-accent px-4 py-2.5 text-sm font-semibold text-gv-bg transition hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gv-accent/40"
          >
            Abrir feed
          </Link>
          <Link
            to="/explorar"
            className="rounded-xl border border-gv-border bg-gv-surface px-4 py-2.5 text-sm font-medium text-gv-text transition hover:border-gv-accent/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gv-accent/40"
          >
            Explorar catálogo
          </Link>
          <Link
            to="/biblioteca"
            className="rounded-xl border border-gv-border bg-gv-surface px-4 py-2.5 text-sm font-medium text-gv-text transition hover:border-gv-accent/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gv-accent/40"
          >
            Minha biblioteca
          </Link>
          <Link
            to="/estatisticas"
            className="rounded-xl border border-gv-border bg-gv-surface px-4 py-2.5 text-sm font-medium text-gv-text transition hover:border-gv-accent/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gv-accent/40"
          >
            Estatísticas
          </Link>
        </div>
      </section>

      <RecommendationsSection showHeadingLink compact />

      {discoverQuery.isLoading ? (
        <div className="space-y-4">
          <div className="h-6 w-40 rounded bg-gv-elevated animate-pulse" />
          <GameGridSkeleton count={5} />
        </div>
      ) : null}

      {discoverQuery.isError ? (
        <p
          className="rounded-xl border border-gv-danger/30 bg-gv-danger/10 px-4 py-3 text-sm text-gv-danger"
          role="alert"
        >
          {getApiErrorMessage(
            discoverQuery.error,
            'Não foi possível carregar as descobertas agora.',
          )}
        </p>
      ) : null}

      {!discoverQuery.isLoading && !discoverQuery.isError && sections.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-gv-border bg-gv-surface/50 px-6 py-12 text-center">
          <p className="font-display text-lg font-semibold text-gv-text">
            Nada para mostrar ainda
          </p>
          <p className="mx-auto mt-2 max-w-md text-sm text-gv-muted">
            Quando a API de discovery estiver disponível, as seções aparecem aqui. Enquanto isso,
            explore o catálogo.
          </p>
        </div>
      ) : null}

      {sections.map((section) => (
        <section key={section.key} className="space-y-4">
          <div className="flex items-end justify-between gap-3">
            <h2 className="font-display text-xl font-semibold text-gv-text md:text-2xl">
              {section.title}
            </h2>
            <Link to="/explorar" className="text-sm text-gv-accent hover:underline">
              Ver tudo
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
            {section.items.map((game) => (
              <GameCover key={`${section.key}-${game.slug}`} game={game} />
            ))}
          </div>
        </section>
      ))}

      {sections.length > 0 ? <RawgAttribution /> : null}
    </div>
  )
}
