import { useEffect, useMemo, useState } from 'react'
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core'
import {
  SortableContext,
  arrayMove,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import {
  Copy,
  Globe,
  GripVertical,
  Heart,
  Link2,
  Lock,
  Pencil,
  Trash2,
} from 'lucide-react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useCurrentUser } from '@/features/auth/hooks'
import {
  useDeleteList,
  useDuplicateList,
  useListDetail,
  useRemoveGameFromList,
  useReorderListGames,
  useToggleListLike,
} from '@/features/lists/hooks'
import { ListFormModal } from '@/features/lists/components/ListFormModal'
import { getApiErrorMessage } from '@/shared/api/client'
import type { ListGameItem } from '@/shared/api/types'
import { getListItems, isListLiked } from '@/shared/lib/content'
import { getGameImageUrl } from '@/shared/lib/games'
import { LIST_PRIVACY_LABELS } from '@/shared/lib/privacy'

function PrivacyBadge({ privacy }: { privacy: 'public' | 'private' | 'unlisted' }) {
  const Icon = privacy === 'private' ? Lock : privacy === 'unlisted' ? Link2 : Globe
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-gv-border bg-gv-elevated px-2.5 py-1 text-xs text-gv-muted">
      <Icon className="h-3.5 w-3.5" aria-hidden />
      {LIST_PRIVACY_LABELS[privacy]}
    </span>
  )
}

interface SortableRowProps {
  item: ListGameItem
  canEdit: boolean
  onRemove: (gameId: string) => void
}

function SortableGameRow({ item, canEdit, onRemove }: SortableRowProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: item.game_id, disabled: !canEdit })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  }

  const game = item.game
  const imageUrl = game ? getGameImageUrl(game) : null

  return (
    <li
      ref={setNodeRef}
      style={style}
      className={[
        'flex items-center gap-3 rounded-2xl border border-gv-border bg-gv-surface p-3',
        isDragging ? 'opacity-80 shadow-lg ring-2 ring-gv-accent/30' : '',
      ].join(' ')}
    >
      {canEdit ? (
        <button
          type="button"
          className="cursor-grab touch-none text-gv-muted hover:text-gv-text active:cursor-grabbing"
          aria-label="Arrastar para reordenar"
          {...attributes}
          {...listeners}
        >
          <GripVertical className="h-5 w-5" aria-hidden />
        </button>
      ) : (
        <span className="w-5 text-center text-xs text-gv-muted">{item.position + 1}</span>
      )}

      <Link
        to={game?.slug ? `/jogo/${game.slug}` : '#'}
        className="flex min-w-0 flex-1 items-center gap-3"
      >
        <div className="h-16 w-12 shrink-0 overflow-hidden rounded-lg bg-gv-elevated">
          {imageUrl ? (
            <img
              src={imageUrl}
              alt={game?.name ? `Capa de ${game.name}` : 'Capa'}
              className="h-full w-full object-cover"
              loading="lazy"
            />
          ) : null}
        </div>
        <div className="min-w-0">
          <p className="truncate font-display text-sm font-semibold text-gv-text">
            {game?.name ?? 'Jogo removido'}
          </p>
          {item.item_comment ? (
            <p className="mt-0.5 line-clamp-1 text-xs text-gv-muted">
              {item.item_comment}
            </p>
          ) : null}
        </div>
      </Link>

      {canEdit ? (
        <button
          type="button"
          onClick={() => onRemove(item.game_id)}
          className="rounded-lg p-2 text-gv-muted hover:bg-gv-elevated hover:text-gv-danger"
          aria-label="Remover da lista"
        >
          <Trash2 className="h-4 w-4" aria-hidden />
        </button>
      ) : null}
    </li>
  )
}

export function ListDetailPage() {
  const { id = '' } = useParams()
  const navigate = useNavigate()
  const { data: user } = useCurrentUser()
  const detailQuery = useListDetail(id)
  const list = detailQuery.data

  const [items, setItems] = useState<ListGameItem[]>([])
  const [isEditOpen, setIsEditOpen] = useState(false)

  const reorderMutation = useReorderListGames(id)
  const removeMutation = useRemoveGameFromList(id)
  const likeMutation = useToggleListLike()
  const duplicateMutation = useDuplicateList()
  const deleteMutation = useDeleteList()

  const isOwner = Boolean(user?.id && list?.user_id === user.id)

  useEffect(() => {
    if (!list) {
      setItems([])
      return
    }
    const source = getListItems(list)
    const sorted = [...source].sort((a, b) => a.position - b.position)
    setItems(sorted)
  }, [list])

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  )

  const gameIds = useMemo(() => items.map((item) => item.game_id), [items])

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event
    if (!over || active.id === over.id || !isOwner) return

    const oldIndex = items.findIndex((item) => item.game_id === active.id)
    const newIndex = items.findIndex((item) => item.game_id === over.id)
    if (oldIndex < 0 || newIndex < 0) return

    const next = arrayMove(items, oldIndex, newIndex).map((item, index) => ({
      ...item,
      position: index,
    }))
    setItems(next)
    void reorderMutation.mutateAsync({
      game_ids: next.map((item) => item.game_id),
    })
  }

  const handleRemove = async (gameId: string) => {
    const confirmed = window.confirm('Remover este jogo da lista?')
    if (!confirmed) return
    await removeMutation.mutateAsync(gameId)
  }

  const handleDuplicate = async () => {
    const duplicated = await duplicateMutation.mutateAsync(id)
    navigate(`/listas/${duplicated.id}`)
  }

  const handleDelete = async () => {
    const confirmed = window.confirm('Excluir esta lista permanentemente?')
    if (!confirmed) return
    await deleteMutation.mutateAsync(id)
    navigate('/listas')
  }

  if (detailQuery.isLoading) {
    return <p className="text-sm text-gv-muted">Carregando lista...</p>
  }

  if (detailQuery.isError || !list) {
    return (
      <div className="mx-auto max-w-3xl space-y-4">
        <p
          className="rounded-xl border border-gv-danger/30 bg-gv-danger/10 px-4 py-3 text-sm text-gv-danger"
          role="alert"
        >
          {getApiErrorMessage(
            detailQuery.error,
            'Não foi possível carregar esta lista. Ela pode ser privada.',
          )}
        </p>
        <Link to="/listas" className="text-sm text-gv-accent hover:underline">
          Voltar para Listas
        </Link>
      </div>
    )
  }

  const ownerName = list.owner?.display_name || list.owner?.username

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <Link to="/listas" className="text-sm text-gv-accent hover:underline">
        ← Listas
      </Link>

      <section className="space-y-4 rounded-3xl border border-gv-border bg-gv-surface p-5 md:p-7">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0 space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <PrivacyBadge privacy={list.privacy} />
              {ownerName ? (
                <span className="text-xs text-gv-muted">por {ownerName}</span>
              ) : null}
            </div>
            <h1 className="font-display text-3xl font-bold tracking-tight text-gv-text">
              {list.title}
            </h1>
            {list.description ? (
              <p className="max-w-2xl text-sm leading-relaxed text-gv-muted">
                {list.description}
              </p>
            ) : null}
          </div>

          {list.cover_url ? (
            <img
              src={list.cover_url}
              alt=""
              className="h-28 w-28 rounded-2xl object-cover"
            />
          ) : null}
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() =>
              void likeMutation.mutateAsync({
                listId: list.id,
                isLiked: isListLiked(list),
              })
            }
            disabled={likeMutation.isPending}
            aria-pressed={isListLiked(list)}
            className={[
              'inline-flex items-center gap-2 rounded-xl border px-3 py-2 text-sm font-medium transition disabled:opacity-50',
              isListLiked(list)
                ? 'border-gv-violet/40 bg-gv-violet/15 text-gv-violet'
                : 'border-gv-border text-gv-muted hover:text-gv-text',
            ].join(' ')}
          >
            <Heart
              className={`h-4 w-4 ${isListLiked(list) ? 'fill-current' : ''}`}
              aria-hidden
            />
            {list.likes_count ?? 0}
          </button>

          <button
            type="button"
            onClick={() => void handleDuplicate()}
            disabled={duplicateMutation.isPending}
            className="inline-flex items-center gap-2 rounded-xl border border-gv-border px-3 py-2 text-sm text-gv-muted transition hover:text-gv-text disabled:opacity-50"
          >
            <Copy className="h-4 w-4" aria-hidden />
            Duplicar
          </button>

          {isOwner ? (
            <>
              <button
                type="button"
                onClick={() => setIsEditOpen(true)}
                className="inline-flex items-center gap-2 rounded-xl border border-gv-border px-3 py-2 text-sm text-gv-muted transition hover:text-gv-text"
              >
                <Pencil className="h-4 w-4" aria-hidden />
                Editar
              </button>
              <button
                type="button"
                onClick={() => void handleDelete()}
                disabled={deleteMutation.isPending}
                className="inline-flex items-center gap-2 rounded-xl border border-gv-danger/30 px-3 py-2 text-sm text-gv-danger disabled:opacity-50"
              >
                <Trash2 className="h-4 w-4" aria-hidden />
                Excluir
              </button>
            </>
          ) : null}
        </div>

        {(likeMutation.error || duplicateMutation.error || deleteMutation.error) ? (
          <p className="text-sm text-gv-danger" role="alert">
            {getApiErrorMessage(
              likeMutation.error || duplicateMutation.error || deleteMutation.error,
              'Não foi possível concluir a ação.',
            )}
          </p>
        ) : null}
      </section>

      <section className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-display text-lg font-semibold text-gv-text">
            Jogos ({items.length})
          </h2>
          {isOwner && items.length > 1 ? (
            <p className="text-xs text-gv-muted">Arraste para reordenar</p>
          ) : null}
        </div>

        {items.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-gv-border px-4 py-8 text-center text-sm text-gv-muted">
            Esta lista ainda não tem jogos. Adicione pelo detalhe de um jogo.
          </p>
        ) : (
          <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragEnd={handleDragEnd}
          >
            <SortableContext items={gameIds} strategy={verticalListSortingStrategy}>
              <ul className="space-y-2">
                {items.map((item) => (
                  <SortableGameRow
                    key={item.game_id}
                    item={item}
                    canEdit={isOwner}
                    onRemove={(gameId) => void handleRemove(gameId)}
                  />
                ))}
              </ul>
            </SortableContext>
          </DndContext>
        )}

        {reorderMutation.error || removeMutation.error ? (
          <p className="text-sm text-gv-danger" role="alert">
            {getApiErrorMessage(
              reorderMutation.error || removeMutation.error,
              'Não foi possível atualizar os jogos da lista.',
            )}
          </p>
        ) : null}
      </section>

      <ListFormModal
        open={isEditOpen}
        onClose={() => setIsEditOpen(false)}
        list={list}
      />
    </div>
  )
}
