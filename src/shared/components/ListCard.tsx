import type { KeyboardEvent, MouseEvent } from 'react'
import { Heart, ListMusic, Lock, Link2, Globe } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import type { GameList } from '@/shared/api/types'
import { UserAvatar } from '@/shared/components/UserAvatar'
import {
  getAuthorDisplayName,
  getListOwner,
} from '@/shared/lib/content'
import { LIST_PRIVACY_LABELS } from '@/shared/lib/privacy'

interface ListCardProps {
  list: GameList
}

function PrivacyIcon({ privacy }: { privacy: GameList['privacy'] }) {
  if (privacy === 'private') return <Lock className="h-3.5 w-3.5" aria-hidden />
  if (privacy === 'unlisted') return <Link2 className="h-3.5 w-3.5" aria-hidden />
  return <Globe className="h-3.5 w-3.5" aria-hidden />
}

export function ListCard({ list }: ListCardProps) {
  const navigate = useNavigate()
  const owner = getListOwner(list)
  const ownerName = owner ? getAuthorDisplayName(owner) : null
  const gamesCount = list.games_count ?? list.items?.length ?? list.games?.length ?? 0

  const handleOwnerClick = (event: MouseEvent | KeyboardEvent) => {
    if (!owner?.username) return
    event.preventDefault()
    event.stopPropagation()
    navigate(`/u/${owner.username}`)
  }

  return (
    <Link
      to={`/listas/${list.id}`}
      className="group flex gap-3 overflow-hidden rounded-2xl border border-gv-border bg-gv-surface transition hover:border-gv-accent/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gv-accent/40"
      aria-label={`Lista ${list.title}`}
    >
      <div className="relative h-28 w-24 shrink-0 overflow-hidden bg-gv-elevated">
        {list.cover_url ? (
          <img
            src={list.cover_url}
            alt=""
            className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
            loading="lazy"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-gv-violet">
            <ListMusic className="h-7 w-7" aria-hidden />
          </div>
        )}
      </div>

      <div className="min-w-0 flex-1 space-y-2 py-3 pr-3">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <h3 className="truncate font-display text-base font-semibold text-gv-text">
              {list.title}
            </h3>
            {owner?.username ? (
              <span
                role="link"
                tabIndex={0}
                onClick={handleOwnerClick}
                onKeyDown={(event) => {
                  if (event.key === 'Enter' || event.key === ' ') {
                    handleOwnerClick(event)
                  }
                }}
                className="mt-0.5 inline-flex max-w-full items-center gap-1.5 text-xs text-gv-muted hover:text-gv-accent"
                aria-label={`Perfil de ${owner.username}`}
              >
                <UserAvatar
                  name={ownerName}
                  src={owner.avatar_url}
                  size="sm"
                  className="!h-5 !w-5"
                />
                <span className="truncate">@{owner.username}</span>
              </span>
            ) : ownerName ? (
              <p className="truncate text-xs text-gv-muted">por {ownerName}</p>
            ) : null}
          </div>
          <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-gv-border bg-gv-elevated px-2 py-0.5 text-[11px] text-gv-muted">
            <PrivacyIcon privacy={list.privacy} />
            {LIST_PRIVACY_LABELS[list.privacy]}
          </span>
        </div>

        {list.description ? (
          <p className="line-clamp-2 text-xs text-gv-muted">{list.description}</p>
        ) : null}

        <div className="flex flex-wrap items-center gap-3 text-xs text-gv-muted">
          <span>
            {gamesCount} {gamesCount === 1 ? 'jogo' : 'jogos'}
          </span>
          {list.likes_count != null ? (
            <span className="inline-flex items-center gap-1">
              <Heart className="h-3 w-3" aria-hidden />
              {list.likes_count}
            </span>
          ) : null}
        </div>
      </div>
    </Link>
  )
}
