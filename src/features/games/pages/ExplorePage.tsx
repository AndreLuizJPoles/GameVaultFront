import { useEffect, useMemo, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { Filter, Search, X } from 'lucide-react'
import { useSearchParams } from 'react-router-dom'
import { useGamesList, useGenres, usePlatforms } from '@/features/games/hooks'
import { getApiErrorMessage } from '@/shared/api/client'
import { GameCover } from '@/shared/components/GameCover'
import { RawgAttribution } from '@/shared/components/RawgAttribution'
import { GameGridSkeleton } from '@/shared/components/skeletons'

const ORDERING_OPTIONS = [
  { value: '', label: 'Relevância' },
  { value: 'name', label: 'Nome (A–Z)' },
  { value: '-name', label: 'Nome (Z–A)' },
  { value: 'released', label: 'Lançamento (antigos)' },
  { value: '-released', label: 'Lançamento (recentes)' },
  { value: 'metacritic', label: 'Metacritic (menor)' },
  { value: '-metacritic', label: 'Metacritic (maior)' },
]

export function ExplorePage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [isFiltersOpen, setIsFiltersOpen] = useState(false)
  const [draftQuery, setDraftQuery] = useState(searchParams.get('q') ?? '')
  const loadMoreRef = useRef<HTMLDivElement | null>(null)

  const filters = useMemo(
    () => ({
      q: searchParams.get('q') ?? '',
      genre: searchParams.get('genre') ?? '',
      platform: searchParams.get('platform') ?? '',
      ordering: searchParams.get('ordering') ?? '',
      page_size: 20,
    }),
    [searchParams],
  )

  const genresQuery = useGenres()
  const platformsQuery = usePlatforms()
  const gamesQuery = useGamesList(filters)

  useEffect(() => {
    setDraftQuery(searchParams.get('q') ?? '')
  }, [searchParams])

  useEffect(() => {
    const node = loadMoreRef.current
    if (!node) return

    const observer = new IntersectionObserver(
      (entries) => {
        if (
          entries[0]?.isIntersecting &&
          gamesQuery.hasNextPage &&
          !gamesQuery.isFetchingNextPage
        ) {
          void gamesQuery.fetchNextPage()
        }
      },
      { rootMargin: '240px' },
    )

    observer.observe(node)
    return () => observer.disconnect()
  }, [gamesQuery])

  const updateParams = (patch: Record<string, string>) => {
    const next = new URLSearchParams(searchParams)
    Object.entries(patch).forEach(([key, value]) => {
      if (!value) next.delete(key)
      else next.set(key, value)
    })
    setSearchParams(next)
  }

  const handleSearchSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    updateParams({ q: draftQuery.trim() })
    setIsFiltersOpen(false)
  }

  const handleClearFilters = () => {
    setDraftQuery('')
    setSearchParams({})
    setIsFiltersOpen(false)
  }

  const games = gamesQuery.data?.pages.flatMap((page) => page.results) ?? []
  const isInitialLoading = gamesQuery.isLoading
  const hasActiveFilters = Boolean(filters.q || filters.genre || filters.platform || filters.ordering)

  const filterControls = (
    <div className="space-y-4">
      <div className="space-y-2">
        <label htmlFor="explore-genre" className="text-xs font-medium uppercase tracking-wide text-gv-muted">
          Gênero
        </label>
        <select
          id="explore-genre"
          value={filters.genre}
          onChange={(event) => updateParams({ genre: event.target.value })}
          className="w-full rounded-xl border border-gv-border bg-gv-elevated px-3 py-2.5 text-sm outline-none focus:border-gv-accent/60"
        >
          <option value="">Todos</option>
          {(genresQuery.data ?? []).map((genre) => (
            <option key={genre.slug} value={genre.slug}>
              {genre.name}
            </option>
          ))}
        </select>
      </div>

      <div className="space-y-2">
        <label htmlFor="explore-platform" className="text-xs font-medium uppercase tracking-wide text-gv-muted">
          Plataforma
        </label>
        <select
          id="explore-platform"
          value={filters.platform}
          onChange={(event) => updateParams({ platform: event.target.value })}
          className="w-full rounded-xl border border-gv-border bg-gv-elevated px-3 py-2.5 text-sm outline-none focus:border-gv-accent/60"
        >
          <option value="">Todas</option>
          {(platformsQuery.data ?? []).map((platform) => (
            <option key={platform.slug} value={platform.slug}>
              {platform.name}
            </option>
          ))}
        </select>
      </div>

      <div className="space-y-2">
        <label htmlFor="explore-ordering" className="text-xs font-medium uppercase tracking-wide text-gv-muted">
          Ordenação
        </label>
        <select
          id="explore-ordering"
          value={filters.ordering}
          onChange={(event) => updateParams({ ordering: event.target.value })}
          className="w-full rounded-xl border border-gv-border bg-gv-elevated px-3 py-2.5 text-sm outline-none focus:border-gv-accent/60"
        >
          {ORDERING_OPTIONS.map((option) => (
            <option key={option.value || 'relevance'} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>

      {hasActiveFilters ? (
        <button
          type="button"
          onClick={handleClearFilters}
          className="w-full rounded-xl border border-gv-border px-3 py-2.5 text-sm text-gv-muted transition hover:border-gv-accent/40 hover:text-gv-text"
        >
          Limpar filtros
        </button>
      ) : null}
    </div>
  )

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <section className="space-y-3">
        <p className="text-sm font-medium uppercase tracking-[0.14em] text-gv-violet">
          Catálogo
        </p>
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="font-display text-3xl font-bold tracking-tight text-gv-text md:text-4xl">
              Explorar
            </h1>
            <p className="mt-2 max-w-2xl text-sm text-gv-muted md:text-base">
              Busque e filtre jogos por gênero, plataforma e ordenação.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setIsFiltersOpen(true)}
            className="inline-flex items-center gap-2 rounded-xl border border-gv-border bg-gv-surface px-3 py-2 text-sm text-gv-text transition hover:border-gv-accent/40 lg:hidden"
            aria-label="Abrir filtros"
          >
            <Filter className="h-4 w-4" aria-hidden />
            Filtros
          </button>
        </div>
      </section>

      <form onSubmit={handleSearchSubmit} className="flex flex-col gap-3 sm:flex-row" role="search">
        <div className="relative flex-1">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gv-muted"
            aria-hidden
          />
          <input
            type="search"
            value={draftQuery}
            onChange={(event) => setDraftQuery(event.target.value)}
            placeholder="Buscar por nome..."
            aria-label="Buscar no catálogo"
            className="w-full rounded-xl border border-gv-border bg-gv-surface py-3 pl-10 pr-3 text-sm outline-none transition placeholder:text-gv-muted focus:border-gv-accent/60 focus:ring-2 focus:ring-gv-accent/20"
          />
        </div>
        <button
          type="submit"
          className="rounded-xl bg-gv-accent px-5 py-3 text-sm font-semibold text-gv-bg transition hover:brightness-110"
        >
          Buscar
        </button>
      </form>

      <div className="grid gap-6 lg:grid-cols-[240px_minmax(0,1fr)]">
        <aside className="hidden lg:block">
          <div className="sticky top-[calc(var(--gv-header-height)+1.5rem)] space-y-4 rounded-2xl border border-gv-border bg-gv-surface p-4">
            <h2 className="font-display text-sm font-semibold text-gv-text">Filtros</h2>
            {filterControls}
          </div>
        </aside>

        <div className="space-y-4">
          {isInitialLoading ? <GameGridSkeleton count={10} /> : null}

          {gamesQuery.isError ? (
            <p
              className="rounded-xl border border-gv-danger/30 bg-gv-danger/10 px-4 py-3 text-sm text-gv-danger"
              role="alert"
            >
              {getApiErrorMessage(
                gamesQuery.error,
                'Não foi possível carregar o catálogo. Verifique se a API está no ar.',
              )}
            </p>
          ) : null}

          {!isInitialLoading && !gamesQuery.isError && games.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-gv-border bg-gv-surface/50 px-6 py-12 text-center">
              <p className="font-display text-lg font-semibold text-gv-text">Nenhum jogo encontrado</p>
              <p className="mx-auto mt-2 max-w-md text-sm text-gv-muted">
                Ajuste a busca ou os filtros e tente de novo.
              </p>
            </div>
          ) : null}

          {games.length > 0 ? (
            <>
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 xl:grid-cols-4">
                {games.map((game) => (
                  <GameCover key={`${game.slug}-${String(game.id ?? game.rawg_id)}`} game={game} />
                ))}
              </div>

              <div ref={loadMoreRef} className="flex justify-center py-2">
                {gamesQuery.isFetchingNextPage ? (
                  <p className="text-sm text-gv-muted">Carregando mais...</p>
                ) : gamesQuery.hasNextPage ? (
                  <button
                    type="button"
                    onClick={() => void gamesQuery.fetchNextPage()}
                    className="rounded-xl border border-gv-border bg-gv-surface px-4 py-2 text-sm text-gv-text transition hover:border-gv-accent/40"
                  >
                    Carregar mais
                  </button>
                ) : (
                  <p className="text-sm text-gv-muted">Fim dos resultados</p>
                )}
              </div>

              <RawgAttribution />
            </>
          ) : null}
        </div>
      </div>

      {isFiltersOpen ? (
        <div className="fixed inset-0 z-40 lg:hidden" role="dialog" aria-modal="true" aria-label="Filtros">
          <button
            type="button"
            className="absolute inset-0 bg-black/60"
            aria-label="Fechar filtros"
            onClick={() => setIsFiltersOpen(false)}
          />
          <div className="absolute inset-x-0 bottom-0 max-h-[85vh] overflow-y-auto rounded-t-3xl border border-gv-border bg-gv-surface p-5 shadow-2xl">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-display text-lg font-semibold text-gv-text">Filtros</h2>
              <button
                type="button"
                onClick={() => setIsFiltersOpen(false)}
                className="rounded-lg p-2 text-gv-muted transition hover:bg-gv-elevated hover:text-gv-text"
                aria-label="Fechar"
              >
                <X className="h-5 w-5" aria-hidden />
              </button>
            </div>
            {filterControls}
            <button
              type="button"
              onClick={() => setIsFiltersOpen(false)}
              className="mt-4 w-full rounded-xl bg-gv-accent px-4 py-3 text-sm font-semibold text-gv-bg"
            >
              Ver resultados
            </button>
          </div>
        </div>
      ) : null}
    </div>
  )
}
