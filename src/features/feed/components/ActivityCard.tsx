import {
  BookOpen,
  Heart,
  Library,
  ListMusic,
  Star,
  UserPlus,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import type { ActivityEvent } from '@/shared/api/types'
import { UserAvatar } from '@/shared/components/UserAvatar'
import { formatRelativeTime } from '@/shared/lib/profile'

interface ActivityCardProps {
  activity: ActivityEvent
}

function normalizeType(type: string) {
  const value = type.toLowerCase()
  if (value.includes('review')) return 'review'
  if (value.includes('rating')) return 'rating'
  if (value.includes('list')) return 'list'
  if (value.includes('library')) return 'library'
  if (value.includes('follow')) return 'follow'
  return value
}

function getPayloadString(payload: Record<string, unknown> | null | undefined, key: string) {
  const value = payload?.[key]
  return typeof value === 'string' ? value : null
}

function getPayloadNumber(payload: Record<string, unknown> | null | undefined, key: string) {
  const value = payload?.[key]
  return typeof value === 'number' ? value : null
}

export function ActivityCard({ activity }: ActivityCardProps) {
  const type = normalizeType(activity.type)
  const actor = activity.actor
  const actorName = actor?.display_name || actor?.username || 'Alguém'
  const username = actor?.username
  const payload = activity.payload ?? {}

  const gameName =
    getPayloadString(payload, 'game_name') ||
    getPayloadString(payload, 'game_title') ||
    (typeof payload.game === 'object' &&
    payload.game &&
    'name' in payload.game &&
    typeof (payload.game as { name?: unknown }).name === 'string'
      ? (payload.game as { name: string }).name
      : null)

  const gameSlug =
    getPayloadString(payload, 'game_slug') ||
    (typeof payload.game === 'object' &&
    payload.game &&
    'slug' in payload.game &&
    typeof (payload.game as { slug?: unknown }).slug === 'string'
      ? (payload.game as { slug: string }).slug
      : null)

  const listTitle =
    getPayloadString(payload, 'list_title') ||
    getPayloadString(payload, 'title') ||
    null

  const listId = getPayloadString(payload, 'list_id')
  const score = getPayloadNumber(payload, 'score')
  const status = getPayloadString(payload, 'status')
  const targetUsername =
    getPayloadString(payload, 'username') ||
    getPayloadString(payload, 'following_username') ||
    getPayloadString(payload, 'target_username')

  let Icon = Heart
  let actionText = 'fez uma atividade'

  if (type === 'review') {
    Icon = BookOpen
    actionText = gameName
      ? `publicou uma review de ${gameName}`
      : 'publicou uma review'
  } else if (type === 'rating') {
    Icon = Star
    actionText =
      gameName && score != null
        ? `avaliou ${gameName} com ${score.toFixed(1)}`
        : gameName
          ? `avaliou ${gameName}`
          : 'avaliou um jogo'
  } else if (type === 'list') {
    Icon = ListMusic
    actionText = listTitle
      ? `criou a lista “${listTitle}”`
      : 'criou uma lista'
  } else if (type === 'library') {
    Icon = Library
    actionText = gameName
      ? `atualizou ${gameName}${status ? ` (${status})` : ''} na biblioteca`
      : 'atualizou a biblioteca'
  } else if (type === 'follow') {
    Icon = UserPlus
    actionText = targetUsername
      ? `começou a seguir @${targetUsername}`
      : 'seguiu alguém'
  }

  return (
    <article className="flex gap-3 rounded-2xl border border-gv-border bg-gv-surface p-4">
      <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gv-elevated text-gv-accent">
        <Icon className="h-4 w-4" aria-hidden />
      </div>

      <div className="min-w-0 flex-1 space-y-2">
        <div className="flex flex-wrap items-center gap-2">
          {username ? (
            <Link
              to={`/u/${username}`}
              className="inline-flex items-center gap-2 text-sm font-medium text-gv-text hover:text-gv-accent"
            >
              <UserAvatar
                name={actorName}
                src={actor?.avatar_url}
                size="sm"
              />
              {actorName}
            </Link>
          ) : (
            <span className="inline-flex items-center gap-2 text-sm font-medium text-gv-text">
              <UserAvatar name={actorName} size="sm" />
              {actorName}
            </span>
          )}
          {activity.created_at ? (
            <span className="text-xs text-gv-muted">
              {formatRelativeTime(activity.created_at)}
            </span>
          ) : null}
        </div>

        <p className="text-sm text-gv-muted">{actionText}</p>

        <div className="flex flex-wrap gap-2">
          {gameSlug ? (
            <Link
              to={`/jogo/${gameSlug}`}
              className="rounded-full border border-gv-border px-2.5 py-1 text-xs text-gv-accent hover:border-gv-accent/40"
            >
              Ver jogo
            </Link>
          ) : null}
          {listId ? (
            <Link
              to={`/listas/${listId}`}
              className="rounded-full border border-gv-border px-2.5 py-1 text-xs text-gv-accent hover:border-gv-accent/40"
            >
              Ver lista
            </Link>
          ) : null}
          {targetUsername ? (
            <Link
              to={`/u/${targetUsername}`}
              className="rounded-full border border-gv-border px-2.5 py-1 text-xs text-gv-accent hover:border-gv-accent/40"
            >
              Ver perfil
            </Link>
          ) : null}
        </div>
      </div>
    </article>
  )
}
