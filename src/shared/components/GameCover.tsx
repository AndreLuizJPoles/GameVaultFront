import { Gamepad2 } from 'lucide-react'
import { Link } from 'react-router-dom'
import type { GameSummary } from '@/shared/api/types'
import { getGameImageUrl, getGameReleaseYear } from '@/shared/lib/games'

interface GameCoverProps {
  game: GameSummary
  className?: string
  showMetacritic?: boolean
}

export function GameCover({ game, className = '', showMetacritic = true }: GameCoverProps) {
  const imageUrl = getGameImageUrl(game)
  const year = getGameReleaseYear(game)

  return (
    <Link
      to={`/jogo/${game.slug}`}
      className={`group block overflow-hidden rounded-[var(--gv-radius)] border border-gv-border bg-gv-surface transition hover:border-gv-accent/40 hover:shadow-[0_0_0_1px_rgba(102,192,244,0.15)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gv-accent/40 ${className}`}
      aria-label={`Ver detalhes de ${game.name}`}
    >
      <article>
        <div className="relative aspect-[3/4] overflow-hidden bg-gv-elevated">
          {imageUrl ? (
            <img
              src={imageUrl}
              alt={`Capa de ${game.name}`}
              loading="lazy"
              className="h-full w-full object-cover transition duration-300 motion-safe:group-hover:scale-[1.03]"
            />
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center gap-2 text-gv-muted">
              <Gamepad2 className="h-8 w-8" aria-hidden />
              <span className="text-xs">Sem capa</span>
            </div>
          )}

          {showMetacritic && game.metacritic != null ? (
            <span className="absolute right-2 top-2 rounded-md bg-gv-bg/85 px-1.5 py-0.5 text-[11px] font-semibold text-gv-accent backdrop-blur">
              {game.metacritic}
            </span>
          ) : null}
        </div>
        <div className="space-y-1 p-3">
          <h3 className="line-clamp-2 font-display text-sm font-semibold text-gv-text">
            {game.name}
          </h3>
          {year ? <p className="text-xs text-gv-muted">{year}</p> : null}
        </div>
      </article>
    </Link>
  )
}
