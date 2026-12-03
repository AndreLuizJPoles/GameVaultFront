import { useMemo, useState } from 'react'
import { Check, ListPlus } from 'lucide-react'
import { useCurrentUser } from '@/features/auth/hooks'
import { useAddGameToList, useMyLists } from '@/features/lists/hooks'
import { getApiErrorMessage } from '@/shared/api/client'

interface AddToListDropdownProps {
  gameId: string
  disabled?: boolean
}

export function AddToListDropdown({ gameId, disabled = false }: AddToListDropdownProps) {
  const { data: user } = useCurrentUser()
  const [isOpen, setIsOpen] = useState(false)
  const [feedback, setFeedback] = useState<string | null>(null)
  const listsQuery = useMyLists(user?.id)
  const addMutation = useAddGameToList()

  const lists = listsQuery.data?.results ?? []

  const sortedLists = useMemo(
    () => [...lists].sort((a, b) => a.title.localeCompare(b.title, 'pt-BR')),
    [lists],
  )

  const handleAdd = async (listId: string) => {
    setFeedback(null)
    try {
      await addMutation.mutateAsync({
        listId,
        payload: { game_id: gameId },
      })
      setFeedback('Jogo adicionado à lista.')
      setIsOpen(false)
    } catch (error) {
      setFeedback(getApiErrorMessage(error, 'Não foi possível adicionar à lista.'))
    }
  }

  return (
    <div className="relative space-y-2">
      <button
        type="button"
        disabled={disabled || listsQuery.isLoading}
        onClick={() => setIsOpen((open) => !open)}
        aria-expanded={isOpen}
        aria-haspopup="listbox"
        className="flex w-full items-center justify-center gap-2 rounded-xl border border-gv-border bg-gv-surface px-4 py-2.5 text-sm font-medium text-gv-text transition hover:border-gv-accent/40 disabled:opacity-50"
      >
        <ListPlus className="h-4 w-4 text-gv-accent" aria-hidden />
        Adicionar à lista
      </button>

      {isOpen ? (
        <div
          role="listbox"
          aria-label="Suas listas"
          className="absolute z-20 mt-1 max-h-56 w-full overflow-y-auto rounded-xl border border-gv-border bg-gv-elevated shadow-xl gv-scrollbar"
        >
          {listsQuery.isError ? (
            <p className="px-3 py-2 text-xs text-gv-danger">
              {getApiErrorMessage(
                listsQuery.error,
                'Não foi possível carregar suas listas.',
              )}
            </p>
          ) : null}

          {sortedLists.length === 0 && !listsQuery.isLoading ? (
            <p className="px-3 py-3 text-xs text-gv-muted">
              Você ainda não tem listas. Crie uma em Listas.
            </p>
          ) : null}

          {sortedLists.map((list) => (
            <button
              key={list.id}
              type="button"
              role="option"
              disabled={addMutation.isPending}
              onClick={() => void handleAdd(list.id)}
              className="flex w-full items-center justify-between gap-2 px-3 py-2.5 text-left text-sm text-gv-text transition hover:bg-gv-surface disabled:opacity-50"
            >
              <span className="truncate">{list.title}</span>
              <Check className="h-3.5 w-3.5 shrink-0 text-gv-muted opacity-0" aria-hidden />
            </button>
          ))}
        </div>
      ) : null}

      {feedback ? (
        <p className="text-xs text-gv-muted" role="status">
          {feedback}
        </p>
      ) : null}
    </div>
  )
}
