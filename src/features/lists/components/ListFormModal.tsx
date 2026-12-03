import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { X } from 'lucide-react'
import type { CreateListPayload, GameList, ListPrivacy } from '@/shared/api/types'
import { LIST_PRIVACY_HINTS, LIST_PRIVACY_LABELS } from '@/shared/lib/privacy'
import { getApiErrorMessage } from '@/shared/api/client'
import { useCreateList, useUpdateList, useUploadListCover } from '@/features/lists/hooks'
import axios from 'axios'

interface ListFormModalProps {
  open: boolean
  onClose: () => void
  list?: GameList | null
  onCreated?: (list: GameList) => void
}

const PRIVACY_OPTIONS: ListPrivacy[] = ['public', 'private', 'unlisted']

export function ListFormModal({
  open,
  onClose,
  list = null,
  onCreated,
}: ListFormModalProps) {
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [privacy, setPrivacy] = useState<ListPrivacy>('public')
  const [coverError, setCoverError] = useState<string | null>(null)

  const createMutation = useCreateList()
  const updateMutation = useUpdateList(list?.id ?? '')
  const coverMutation = useUploadListCover(list?.id ?? '')

  const isEditing = Boolean(list)
  const isPending =
    createMutation.isPending || updateMutation.isPending || coverMutation.isPending
  const error = createMutation.error || updateMutation.error

  useEffect(() => {
    if (!open) return
    setTitle(list?.title ?? '')
    setDescription(list?.description ?? '')
    setPrivacy(list?.privacy ?? 'public')
    setCoverError(null)
  }, [open, list])

  if (!open) return null

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault()
    const trimmed = title.trim()
    if (!trimmed) return

    const payload: CreateListPayload = {
      title: trimmed,
      description: description.trim() || null,
      privacy,
    }

    if (isEditing && list) {
      await updateMutation.mutateAsync(payload)
      onClose()
      return
    }

    const created = await createMutation.mutateAsync(payload)
    onCreated?.(created)
    onClose()
  }

  const handleCover = async (file: File | null) => {
    if (!file || !list) return
    setCoverError(null)
    try {
      await coverMutation.mutateAsync(file)
    } catch (err) {
      if (axios.isAxiosError(err) && err.response?.status === 503) {
        setCoverError(
          'Armazenamento de capas não está configurado no servidor. Tente novamente mais tarde.',
        )
        return
      }
      if (axios.isAxiosError(err) && err.response?.status === 404) {
        setCoverError('Upload de capa ainda não está disponível na API.')
        return
      }
      setCoverError(getApiErrorMessage(err, 'Não foi possível enviar a capa.'))
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 p-4 sm:items-center"
      role="dialog"
      aria-modal="true"
      aria-labelledby="list-form-title"
    >
      <button
        type="button"
        className="absolute inset-0 cursor-default"
        aria-label="Fechar"
        onClick={onClose}
      />

      <form
        onSubmit={(event) => void handleSubmit(event)}
        className="relative z-10 w-full max-w-lg space-y-4 rounded-2xl border border-gv-border bg-gv-surface p-5 shadow-2xl"
      >
        <div className="flex items-center justify-between gap-3">
          <h2 id="list-form-title" className="font-display text-lg font-semibold text-gv-text">
            {isEditing ? 'Editar lista' : 'Nova lista'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-gv-muted hover:bg-gv-elevated hover:text-gv-text"
            aria-label="Fechar"
          >
            <X className="h-4 w-4" aria-hidden />
          </button>
        </div>

        <div className="space-y-1.5">
          <label htmlFor="list-title" className="text-xs font-medium text-gv-muted">
            Título
          </label>
          <input
            id="list-title"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            required
            maxLength={100}
            className="w-full rounded-xl border border-gv-border bg-gv-elevated px-3 py-2.5 text-sm outline-none focus:border-gv-accent/60"
            placeholder="Ex.: Melhores RPGs de 2024"
          />
        </div>

        <div className="space-y-1.5">
          <label htmlFor="list-description" className="text-xs font-medium text-gv-muted">
            Descrição
          </label>
          <textarea
            id="list-description"
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            rows={3}
            className="w-full resize-y rounded-xl border border-gv-border bg-gv-elevated px-3 py-2.5 text-sm outline-none focus:border-gv-accent/60"
            placeholder="Opcional"
          />
        </div>

        <fieldset className="space-y-2">
          <legend className="text-xs font-medium text-gv-muted">Privacidade</legend>
          <div className="grid gap-2">
            {PRIVACY_OPTIONS.map((option) => (
              <label
                key={option}
                className={[
                  'flex cursor-pointer items-start gap-3 rounded-xl border px-3 py-2.5 transition',
                  privacy === option
                    ? 'border-gv-accent/40 bg-gv-accent/10'
                    : 'border-gv-border bg-gv-elevated/50 hover:border-gv-border',
                ].join(' ')}
              >
                <input
                  type="radio"
                  name="privacy"
                  value={option}
                  checked={privacy === option}
                  onChange={() => setPrivacy(option)}
                  className="mt-1 accent-gv-accent"
                />
                <span>
                  <span className="block text-sm font-medium text-gv-text">
                    {LIST_PRIVACY_LABELS[option]}
                  </span>
                  <span className="block text-xs text-gv-muted">
                    {LIST_PRIVACY_HINTS[option]}
                  </span>
                </span>
              </label>
            ))}
          </div>
        </fieldset>

        {isEditing && list ? (
          <div className="space-y-2">
            <label className="text-xs font-medium text-gv-muted">Capa</label>
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif"
              disabled={coverMutation.isPending}
              onChange={(event) => {
                const file = event.target.files?.[0] ?? null
                void handleCover(file)
                event.target.value = ''
              }}
              className="block w-full text-sm text-gv-muted file:mr-3 file:rounded-lg file:border-0 file:bg-gv-elevated file:px-3 file:py-2 file:text-sm file:text-gv-text"
            />
            {coverError ? (
              <p className="text-xs text-gv-danger" role="alert">
                {coverError}
              </p>
            ) : null}
          </div>
        ) : null}

        {error ? (
          <p className="text-sm text-gv-danger" role="alert">
            {getApiErrorMessage(error, 'Não foi possível salvar a lista.')}
          </p>
        ) : null}

        <div className="flex justify-end gap-2 pt-1">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-gv-border px-4 py-2 text-sm text-gv-muted hover:text-gv-text"
          >
            Cancelar
          </button>
          <button
            type="submit"
            disabled={!title.trim() || isPending}
            className="rounded-xl bg-gv-accent px-4 py-2 text-sm font-semibold text-gv-bg disabled:opacity-50"
          >
            {isPending ? 'Salvando...' : isEditing ? 'Salvar' : 'Criar lista'}
          </button>
        </div>
      </form>
    </div>
  )
}
