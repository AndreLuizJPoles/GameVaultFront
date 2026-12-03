import type { LibraryStatus } from '@/shared/api/types'

export const LIBRARY_STATUS_VALUES: LibraryStatus[] = [
  'wishlist',
  'playing',
  'paused',
  'abandoned',
  'finished',
  'completed_100',
]

export const LIBRARY_STATUS_LABELS: Record<LibraryStatus, string> = {
  wishlist: 'Lista de desejos',
  playing: 'Jogando',
  paused: 'Pausado',
  abandoned: 'Abandonado',
  finished: 'Finalizado',
  completed_100: '100% completo',
}

export function getLibraryStatusLabel(status: LibraryStatus) {
  return LIBRARY_STATUS_LABELS[status]
}
