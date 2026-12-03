import { apiClient } from '@/shared/api/client'
import type {
  AppNotification,
  PaginatedNotifications,
  UnreadCountResponse,
} from '@/shared/api/types'

function normalizeNotifications(
  data: PaginatedNotifications | AppNotification[],
): PaginatedNotifications {
  if (Array.isArray(data)) {
    return { results: data, count: data.length, page: 1 }
  }

  return {
    results: data.results ?? [],
    count: data.count,
    page: data.page,
    page_size: data.page_size,
    total_pages: data.total_pages,
    next: data.next,
    previous: data.previous,
  }
}

export async function fetchNotifications(page = 1) {
  const { data } = await apiClient.get<PaginatedNotifications | AppNotification[]>(
    '/notifications',
    { params: { page } },
  )
  return normalizeNotifications(data)
}

export async function fetchUnreadCount() {
  const { data } = await apiClient.get<UnreadCountResponse | number>(
    '/notifications/unread-count',
  )
  if (typeof data === 'number') return data
  return data.unread_count ?? data.count ?? 0
}

export async function markNotificationRead(id: string) {
  const { data } = await apiClient.patch<AppNotification>(`/notifications/${id}/read`)
  return data
}

export async function markAllNotificationsRead() {
  await apiClient.post('/notifications/read-all')
}
