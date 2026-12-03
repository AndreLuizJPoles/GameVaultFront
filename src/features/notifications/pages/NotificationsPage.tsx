import { Bell } from 'lucide-react'
import { Link } from 'react-router-dom'
import {
  useMarkAllNotificationsRead,
  useMarkNotificationRead,
  useNotifications,
} from '@/features/notifications/hooks'
import { getApiErrorMessage } from '@/shared/api/client'
import type { AppNotification } from '@/shared/api/types'
import { UserAvatar } from '@/shared/components/UserAvatar'
import { formatRelativeTime } from '@/shared/lib/profile'

function notificationCopy(notification: AppNotification) {
  const actorName =
    notification.actor?.display_name ||
    notification.actor?.username ||
    'Alguém'
  const type = notification.type

  if (type === 'follow') return `${actorName} começou a te seguir`
  if (type === 'review_like') return `${actorName} curtiu sua review`
  if (type === 'review_comment') return `${actorName} comentou na sua review`
  if (type === 'list_like') return `${actorName} curtiu sua lista`
  return `${actorName} interagiu com você`
}

function notificationHref(notification: AppNotification) {
  const payload = notification.payload ?? {}
  if (typeof payload.list_id === 'string') return `/listas/${payload.list_id}`
  if (typeof payload.game_slug === 'string') return `/jogo/${payload.game_slug}`
  if (notification.actor?.username) return `/u/${notification.actor.username}`
  return null
}

export function NotificationsPage() {
  const notificationsQuery = useNotifications(1)
  const markRead = useMarkNotificationRead()
  const markAll = useMarkAllNotificationsRead()
  const notifications = notificationsQuery.data?.results ?? []

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <section className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-3">
          <p className="text-sm font-medium uppercase tracking-[0.14em] text-gv-violet">
            Social
          </p>
          <h1 className="font-display text-3xl font-bold tracking-tight text-gv-text">
            Notificações
          </h1>
          <p className="text-sm text-gv-muted">
            Follows, curtidas e comentários relacionados ao seu conteúdo.
          </p>
        </div>

        <button
          type="button"
          onClick={() => void markAll.mutateAsync()}
          disabled={markAll.isPending || notifications.length === 0}
          className="rounded-xl border border-gv-border bg-gv-surface px-3 py-2 text-sm text-gv-text hover:border-gv-accent/40 disabled:opacity-50"
        >
          {markAll.isPending ? 'Marcando...' : 'Marcar todas como lidas'}
        </button>
      </section>

      {notificationsQuery.isLoading ? (
        <p className="text-sm text-gv-muted">Carregando notificações...</p>
      ) : null}

      {notificationsQuery.isError ? (
        <p
          className="rounded-xl border border-gv-danger/30 bg-gv-danger/10 px-4 py-3 text-sm text-gv-danger"
          role="alert"
        >
          {getApiErrorMessage(
            notificationsQuery.error,
            'Não foi possível carregar as notificações.',
          )}
        </p>
      ) : null}

      {!notificationsQuery.isLoading &&
      !notificationsQuery.isError &&
      notifications.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-gv-border bg-gv-surface/50 px-6 py-12 text-center">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-gv-elevated text-gv-violet">
            <Bell className="h-6 w-6" aria-hidden />
          </div>
          <p className="font-display text-lg font-semibold text-gv-text">
            Nenhuma notificação
          </p>
          <p className="mx-auto mt-2 max-w-md text-sm text-gv-muted">
            Quando alguém seguir você ou interagir com seu conteúdo, aparece aqui.
          </p>
        </div>
      ) : null}

      <ul className="space-y-2">
        {notifications.map((notification) => {
          const isUnread = !notification.read_at
          const href = notificationHref(notification)
          const actorName =
            notification.actor?.display_name ||
            notification.actor?.username ||
            'Usuário'

          const content = (
            <div className="flex items-start gap-3">
              <UserAvatar
                name={actorName}
                src={notification.actor?.avatar_url}
                size="md"
              />
              <div className="min-w-0 flex-1">
                <p className="text-sm text-gv-text">
                  {notificationCopy(notification)}
                </p>
                {notification.created_at ? (
                  <p className="mt-1 text-xs text-gv-muted">
                    {formatRelativeTime(notification.created_at)}
                  </p>
                ) : null}
              </div>
              {isUnread ? (
                <button
                  type="button"
                  onClick={(event) => {
                    event.preventDefault()
                    event.stopPropagation()
                    void markRead.mutateAsync(notification.id)
                  }}
                  className="shrink-0 rounded-full border border-gv-border px-2.5 py-1 text-[11px] text-gv-muted hover:text-gv-text"
                >
                  Marcar lida
                </button>
              ) : null}
            </div>
          )

          return (
            <li key={notification.id}>
              {href ? (
                <Link
                  to={href}
                  onClick={() => {
                    if (isUnread) void markRead.mutateAsync(notification.id)
                  }}
                  className={[
                    'block rounded-2xl border px-3 py-3 transition hover:border-gv-accent/40',
                    isUnread
                      ? 'border-gv-accent/30 bg-gv-accent/5'
                      : 'border-gv-border bg-gv-surface',
                  ].join(' ')}
                >
                  {content}
                </Link>
              ) : (
                <div
                  className={[
                    'rounded-2xl border px-3 py-3',
                    isUnread
                      ? 'border-gv-accent/30 bg-gv-accent/5'
                      : 'border-gv-border bg-gv-surface',
                  ].join(' ')}
                >
                  {content}
                </div>
              )}
            </li>
          )
        })}
      </ul>
    </div>
  )
}
