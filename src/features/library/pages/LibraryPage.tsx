import { useMemo, useState } from 'react'
import { Download, Heart, Library } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useExportLibrary, useLibrary } from '@/features/library/hooks'
import { getApiErrorMessage } from '@/shared/api/client'
import type { LibraryStatus } from '@/shared/api/types'
import { StatusChip } from '@/shared/components/StatusChip'
import { LibraryRowSkeleton } from '@/shared/components/skeletons'
import { getGameImageUrl } from '@/shared/lib/games'
import {
  LIBRARY_STATUS_LABELS,
  LIBRARY_STATUS_VALUES,
} from '@/shared/lib/library-status'

export function LibraryPage() {
  const [statusFilter, setStatusFilter] = useState<LibraryStatus | ''>('')
  const [exportError, setExportError] = useState<string | null>(null)
  const libraryQuery = useLibrary(statusFilter)
  const exportMutation = useExportLibrary()
  const entries = libraryQuery.data?.results ?? []

  const tabs = useMemo(
    () => [{ value: '' as const, label: 'Todos' }, ...LIBRARY_STATUS_VALUES.map((value) => ({
      value,
      label: LIBRARY_STATUS_LABELS[value],
    }))],
    [],
  )

  const handleExport = async () => {
    setExportError(null)
    try {
      const { blob, filename } = await exportMutation.mutateAsync()
      const url = URL.createObjectURL(blob)
      const anchor = document.createElement('a')
      anchor.href = url
      anchor.download = filename
      anchor.rel = 'noopener'
      document.body.appendChild(anchor)
      anchor.click()
      anchor.remove()
      URL.revokeObjectURL(url)
    } catch (error) {
      setExportError(
        getApiErrorMessage(error, 'Não foi possível exportar a biblioteca.'),
      )
    }
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <section className="space-y-3">
        <p className="text-sm font-medium uppercase tracking-[0.14em] text-gv-violet">
          Sua coleção
        </p>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-2">
            <h1 className="font-display text-3xl font-bold tracking-tight text-gv-text md:text-4xl">
              Biblioteca
            </h1>
            <p className="max-w-2xl text-sm text-gv-muted md:text-base">
              Acompanhe status, horas jogadas, notas e favoritos.
            </p>
          </div>
          <button
            type="button"
            onClick={() => void handleExport()}
            disabled={exportMutation.isPending}
            aria-label="Exportar biblioteca em JSON"
            className="inline-flex items-center gap-2 rounded-xl border border-gv-border bg-gv-surface px-3 py-2.5 text-sm font-medium text-gv-text transition hover:border-gv-accent/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gv-accent/40 disabled:opacity-60"
          >
            <Download className="h-4 w-4 text-gv-accent" aria-hidden />
            {exportMutation.isPending ? 'Exportando...' : 'Exportar JSON'}
          </button>
        </div>
        {exportError ? (
          <p className="text-sm text-gv-danger" role="alert">
            {exportError}
          </p>
        ) : null}
      </section>

      <div className="flex gap-2 overflow-x-auto pb-1 gv-scrollbar" role="tablist" aria-label="Filtrar por status">
        {tabs.map((tab) => {
          const isActive = statusFilter === tab.value
          return (
            <button
              key={tab.value || 'all'}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setStatusFilter(tab.value)}
              className={[
                'shrink-0 rounded-full border px-3 py-1.5 text-xs font-medium transition',
                isActive
                  ? 'border-gv-accent/40 bg-gv-accent/15 text-gv-accent'
                  : 'border-gv-border bg-gv-surface text-gv-muted hover:text-gv-text',
              ].join(' ')}
            >
              {tab.label}
            </button>
          )
        })}
      </div>

      {libraryQuery.isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, index) => (
            <LibraryRowSkeleton key={index} />
          ))}
        </div>
      ) : null}

      {libraryQuery.isError ? (
        <p
          className="rounded-xl border border-gv-danger/30 bg-gv-danger/10 px-4 py-3 text-sm text-gv-danger"
          role="alert"
        >
          {getApiErrorMessage(
            libraryQuery.error,
            'Não foi possível carregar sua biblioteca.',
          )}
        </p>
      ) : null}

      {!libraryQuery.isLoading && !libraryQuery.isError && entries.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-gv-border bg-gv-surface/50 px-6 py-12 text-center">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-gv-elevated text-gv-violet">
            <Library className="h-6 w-6" aria-hidden />
          </div>
          <p className="font-display text-lg font-semibold text-gv-text">Biblioteca vazia</p>
          <p className="mx-auto mt-2 max-w-md text-sm text-gv-muted">
            Explore o catálogo e adicione jogos com um status para vê-los aqui.
          </p>
          <Link
            to="/explorar"
            className="mt-4 inline-flex rounded-xl bg-gv-accent px-4 py-2.5 text-sm font-semibold text-gv-bg"
          >
            Ir para Explorar
          </Link>
        </div>
      ) : null}

      {entries.length > 0 ? (
        <ul className="space-y-3">
          {entries.map((entry) => {
            const game = entry.game
            const imageUrl = game ? getGameImageUrl(game) : null

            return (
              <li key={entry.id}>
                <Link
                  to={game?.slug ? `/jogo/${game.slug}` : '/explorar'}
                  className="flex gap-3 rounded-2xl border border-gv-border bg-gv-surface p-3 transition hover:border-gv-accent/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gv-accent/40"
                >
                  <div className="h-24 w-16 shrink-0 overflow-hidden rounded-lg bg-gv-elevated">
                    {imageUrl ? (
                      <img
                        src={imageUrl}
                        alt={game?.name ? `Capa de ${game.name}` : 'Capa do jogo'}
                        className="h-full w-full object-cover"
                        loading="lazy"
                      />
                    ) : null}
                  </div>

                  <div className="min-w-0 flex-1 space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <h2 className="truncate font-display text-base font-semibold text-gv-text">
                          {game?.name ?? 'Jogo removido'}
                        </h2>
                        <div className="mt-1">
                          <StatusChip status={entry.status} />
                        </div>
                      </div>
                      {entry.is_favorite ? (
                        <Heart className="h-4 w-4 shrink-0 fill-gv-violet text-gv-violet" aria-label="Favorito" />
                      ) : null}
                    </div>

                    <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-gv-muted">
                      {entry.hours_played != null ? (
                        <span>{entry.hours_played}h jogadas</span>
                      ) : null}
                      {entry.notes ? (
                        <span className="line-clamp-1">{entry.notes}</span>
                      ) : null}
                    </div>
                  </div>
                </Link>
              </li>
            )
          })}
        </ul>
      ) : null}
    </div>
  )
}
