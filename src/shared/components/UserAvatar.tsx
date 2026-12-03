import { UserRound } from 'lucide-react'

interface UserAvatarProps {
  name?: string | null
  src?: string | null
  size?: 'sm' | 'md' | 'lg' | 'xl'
  accentColor?: string | null
  className?: string
}

const SIZE_CLASSES = {
  sm: 'h-8 w-8 text-xs',
  md: 'h-10 w-10 text-sm',
  lg: 'h-16 w-16 text-lg',
  xl: 'h-24 w-24 text-2xl',
} as const

export function UserAvatar({
  name,
  src,
  size = 'md',
  accentColor,
  className = '',
}: UserAvatarProps) {
  const initial = (name || '?').trim().charAt(0).toUpperCase() || '?'

  return (
    <div
      className={[
        'inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full border border-gv-border bg-gv-elevated font-display font-semibold text-gv-text',
        SIZE_CLASSES[size],
        className,
      ].join(' ')}
      style={accentColor ? { boxShadow: `0 0 0 2px ${accentColor}` } : undefined}
      aria-hidden={!src}
    >
      {src ? (
        <img src={src} alt="" className="h-full w-full object-cover" loading="lazy" />
      ) : (
        <span className="flex items-center justify-center gap-0.5 text-gv-accent">
          {initial && initial !== '?' ? (
            initial
          ) : (
            <UserRound className="h-1/2 w-1/2" aria-hidden />
          )}
        </span>
      )}
    </div>
  )
}
