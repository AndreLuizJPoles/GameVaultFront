import { useState } from 'react'
import { ListMusic, Plus } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useCurrentUser } from '@/features/auth/hooks'
import { useDiscoverLists, useMyLists } from '@/features/lists/hooks'
import { ListFormModal } from '@/features/lists/components/ListFormModal'
import { ListCard } from '@/shared/components/ListCard'
import { getApiErrorMessage } from '@/shared/api/client'
import type { GameList } from '@/shared/api/types'

export function ListsPage() {
  const navigate = useNavigate()
  const { data: user } = useCurrentUser()
  const [isModalOpen, setIsModalOpen] = useState(false)
  const myListsQuery = useMyLists(user?.id)
  const discoverQuery = useDiscoverLists()

  const myLists = myListsQuery.data?.results ?? []
  const publicLists = discoverQuery.data?.results ?? []

  const handleCreated = (list: GameList) => {
    navigate(`/listas/${list.id}`)
  }

  return (
    <div className="mx-auto max-w-4xl space-y-8">
      <section className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-3">
          <p className="text-sm font-medium uppercase tracking-[0.14em] text-gv-violet">
            Coleções
          </p>
          <h1 className="font-display text-3xl font-bold tracking-tight text-gv-text md:text-4xl">
            Listas
          </h1>
          <p className="max-w-2xl text-sm text-gv-muted md:text-base">
            Monte coleções temáticas, compartilhe e descubra listas públicas da comunidade.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setIsModalOpen(true)}
          className="inline-flex items-center gap-2 rounded-xl bg-gv-accent px-4 py-2.5 text-sm font-semibold text-gv-bg transition hover:brightness-110"
        >
          <Plus className="h-4 w-4" aria-hidden />
          Nova lista
        </button>
      </section>

      <section className="space-y-4">
        <h2 className="font-display text-lg font-semibold text-gv-text">Minhas listas</h2>

        {myListsQuery.isLoading ? (
          <p className="text-sm text-gv-muted">Carregando suas listas...</p>
        ) : null}

        {myListsQuery.isError ? (
          <p
            className="rounded-xl border border-gv-danger/30 bg-gv-danger/10 px-4 py-3 text-sm text-gv-danger"
            role="alert"
          >
            {getApiErrorMessage(
              myListsQuery.error,
              'Não foi possível carregar suas listas.',
            )}
          </p>
        ) : null}

        {!myListsQuery.isLoading && !myListsQuery.isError && myLists.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-gv-border bg-gv-surface/50 px-6 py-10 text-center">
            <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-gv-elevated text-gv-violet">
              <ListMusic className="h-6 w-6" aria-hidden />
            </div>
            <p className="font-display text-lg font-semibold text-gv-text">
              Nenhuma lista ainda
            </p>
            <p className="mx-auto mt-2 max-w-md text-sm text-gv-muted">
              Crie sua primeira lista para organizar jogos por tema, mood ou ranking pessoal.
            </p>
          </div>
        ) : null}

        {myLists.length > 0 ? (
          <div className="grid gap-3 sm:grid-cols-2">
            {myLists.map((list) => (
              <ListCard key={list.id} list={list} />
            ))}
          </div>
        ) : null}
      </section>

      <section className="space-y-4">
        <h2 className="font-display text-lg font-semibold text-gv-text">
          Descobrir listas públicas
        </h2>

        {discoverQuery.isLoading ? (
          <p className="text-sm text-gv-muted">Carregando listas públicas...</p>
        ) : null}

        {discoverQuery.isError ? (
          <p
            className="rounded-xl border border-gv-danger/30 bg-gv-danger/10 px-4 py-3 text-sm text-gv-danger"
            role="alert"
          >
            {getApiErrorMessage(
              discoverQuery.error,
              'Não foi possível carregar listas públicas.',
            )}
          </p>
        ) : null}

        {!discoverQuery.isLoading &&
        !discoverQuery.isError &&
        publicLists.length === 0 ? (
          <p className="text-sm text-gv-muted">
            Nenhuma lista pública por enquanto.
          </p>
        ) : null}

        {publicLists.length > 0 ? (
          <div className="grid gap-3 sm:grid-cols-2">
            {publicLists.map((list) => (
              <ListCard key={list.id} list={list} />
            ))}
          </div>
        ) : null}
      </section>

      <ListFormModal
        open={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onCreated={handleCreated}
      />
    </div>
  )
}
