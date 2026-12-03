import type { LibraryStatus } from '@/shared/api/types'
import { getLibraryStatusLabel } from '@/shared/lib/library-status'

const STATUS_STYLES: Record<LibraryStatus, string> = {
  wishlist: 'bg-gv-violet/15 text-gv-violet border-gv-violet/30',
  playing: 'bg-gv-accent/15 text-gv-accent border-gv-accent/30',
  paused: 'bg-amber-400/10 text-amber-300 border-amber-400/30',
  abandoned: 'bg-gv-danger/10 text-gv-danger border-gv-danger/30',
  finished: 'bg-gv-success/10 text-gv-success border-gv-success/30',
  completed_100: 'bg-gv-success/20 text-gv-success border-gv-success/40',
}

interface StatusChipProps {
  status: LibraryStatus
  className?: string
}

export function StatusChip({ status, className = '' }: StatusChipProps) {
  return (
    <span
      className={[
        'inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium',
        STATUS_STYLES[status],
        className,
      ].join(' ')}
    >
      {getLibraryStatusLabel(status)}
    </span>
  )
}
