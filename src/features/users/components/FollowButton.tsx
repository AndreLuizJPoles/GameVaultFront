import { UserMinus, UserPlus } from 'lucide-react'
import { getApiErrorMessage } from '@/shared/api/client'
import { useFollowStatus, useToggleFollow } from '@/features/follows/hooks'

interface FollowButtonProps {
  username: string
  initialFollowing?: boolean
}

export function FollowButton({ username, initialFollowing }: FollowButtonProps) {
  const statusQuery = useFollowStatus(username)
  const toggleMutation = useToggleFollow(username)

  const isFollowing = Boolean(
    statusQuery.data?.following ?? initialFollowing ?? false,
  )

  const handleClick = () => {
    void toggleMutation.mutateAsync(isFollowing)
  }

  return (
    <div className="space-y-2">
      <button
        type="button"
        onClick={handleClick}
        disabled={toggleMutation.isPending || statusQuery.isLoading}
        aria-pressed={isFollowing}
        className={[
          'inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition disabled:opacity-50',
          isFollowing
            ? 'border border-gv-border bg-gv-surface text-gv-text hover:border-gv-danger/40 hover:text-gv-danger'
            : 'bg-gv-accent text-gv-bg hover:brightness-110',
        ].join(' ')}
      >
        {isFollowing ? (
          <UserMinus className="h-4 w-4" aria-hidden />
        ) : (
          <UserPlus className="h-4 w-4" aria-hidden />
        )}
        {toggleMutation.isPending
          ? 'Aguarde...'
          : isFollowing
            ? 'Deixar de seguir'
            : 'Seguir'}
      </button>

      {toggleMutation.isError ? (
        <p className="text-xs text-gv-danger" role="alert">
          {getApiErrorMessage(
            toggleMutation.error,
            'Não foi possível atualizar o follow.',
          )}
        </p>
      ) : null}
    </div>
  )
}
