import { useEffect, useRef, useState } from 'react'
import { Bell } from 'lucide-react'
import { Link } from 'react-router-dom'
import {
  useMarkAllNotificationsRead,
  useMarkNotificationRead,
  useNotifications,
  useUnreadNotificationCount,
} from '@/features/notifications/hooks'
import { formatRelativeTime } from '@/shared/lib/profile'

export function NotificationBell() {
  const [isOpen, setIsOpen] = useState(false)
  const panelRef = useRef<HTMLDivElement>(null)
  const unreadQuery = useUnreadNotificationCount()
  const listQuery = useNotifications(1)
  const markRead = useMarkNotificationRead()
  const markAll = useMarkAllNotificationsRead()

  const unread = unreadQuery.data ?? 0
  const notifications = (listQuery.data?.results ?? []).slice(0, 5)

  useEffect(() => {
    if (!isOpen) return

    const handlePointerDown = (event: MouseEvent) => {
      if (!panelRef.current?.contains(event.target as Node)) {
        setIsOpen(false)
      }
    }

    document.addEventListener('mousedown', handlePointerDown)
    return () => document.removeEventListener('mousedown', handlePointerDown)
  }, [isOpen])

  return (
    <div className="relative shrink-0" ref={panelRef}>
      <button
        type="button"
        onClick={() => setIsOpen((open) => !open)}
        aria-expanded={isOpen}
        aria-haspopup="menu"
        aria-label={
          unread > 0
            ? `Notificações, ${unread} não lidas`
            : 'Notificações'
        }
        className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-gv-border bg-gv-surface text-gv-text transition hover:border-gv-accent/40"
      >
        <Bell className="h-4 w-4" aria-hidden />
        {unread > 0 ? (
          <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-gv-accent px-1 text-[10px] font-bold text-gv-bg">
            {unread > 99 ? '99+' : unread}
          </span>
        ) : null}
      </button>

      {isOpen ? (
        <div
          role="menu"
          className="absolute right-0 z-40 mt-2 w-80 overflow-hidden rounded-xl border border-gv-border bg-gv-elevated shadow-xl"
        >
          <div className="flex items-center justify-between border-b border-gv-border px-3 py-2">
            <p className="text-sm font-medium text-gv-text">Notificações</p>
            <button
              type="button"
              onClick={() => void markAll.mutateAsync()}
              disabled={markAll.isPending || unread === 0}
              className="text-xs text-gv-accent hover:underline disabled:opacity-50"
            >
              Marcar todas
            </button>
          </div>

          {listQuery.isLoading ? (
            <p className="px-3 py-4 text-xs text-gv-muted">Carregando...</p>
          ) : null}

          {!listQuery.isLoading && notifications.length === 0 ? (
            <p className="px-3 py-4 text-xs text-gv-muted">
              Nenhuma notificação por enquanto.
            </p>
          ) : null}

          <ul className="max-h-80 overflow-y-auto">
            {notifications.map((notification) => {
              const isUnread = !notification.read_at
              const actor =
                notification.actor?.display_name ||
                notification.actor?.username ||
                'Alguém'
              const href = notification.actor?.username
                ? `/u/${notification.actor.username}`
                : '/notificacoes'

              return (
                <li key={notification.id}>
                  <Link
                    to={href}
                    role="menuitem"
                    onClick={() => {
                      setIsOpen(false)
                      if (isUnread) void markRead.mutateAsync(notification.id)
                    }}
                    className={[
                      'block px-3 py-2.5 text-left transition hover:bg-gv-surface',
                      isUnread ? 'bg-gv-accent/5' : '',
                    ].join(' ')}
                  >
                    <p className="text-sm text-gv-text">
                      {notification.type === 'follow'
                        ? `${actor} começou a te seguir`
                        : `${actor} · ${notification.type}`}
                    </p>
                    {notification.created_at ? (
                      <p className="mt-0.5 text-[11px] text-gv-muted">
                        {formatRelativeTime(notification.created_at)}
                      </p>
                    ) : null}
                  </Link>
                </li>
              )
            })}
          </ul>

          <Link
            to="/notificacoes"
            onClick={() => setIsOpen(false)}
            className="block border-t border-gv-border px-3 py-2.5 text-center text-sm text-gv-accent hover:bg-gv-surface"
          >
            Ver todas
          </Link>
        </div>
      ) : null}
    </div>
  )
}
