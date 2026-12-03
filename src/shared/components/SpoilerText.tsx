import { useState } from 'react'
import { Eye, EyeOff } from 'lucide-react'

interface SpoilerTextProps {
  text: string
  hasSpoilers: boolean
  className?: string
}

export function SpoilerText({ text, hasSpoilers, className = '' }: SpoilerTextProps) {
  const [isRevealed, setIsRevealed] = useState(false)

  if (!hasSpoilers) {
    return (
      <p className={`whitespace-pre-wrap text-sm leading-relaxed text-gv-muted ${className}`}>
        {text}
      </p>
    )
  }

  return (
    <div className={`space-y-2 ${className}`}>
      <div className="relative">
        <p
          className={[
            'whitespace-pre-wrap text-sm leading-relaxed text-gv-muted transition',
            isRevealed ? '' : 'select-none blur-sm',
          ].join(' ')}
          aria-hidden={!isRevealed}
        >
          {text}
        </p>
        {!isRevealed ? (
          <div className="absolute inset-0 flex items-center justify-center rounded-xl bg-gv-elevated/40">
            <button
              type="button"
              onClick={() => setIsRevealed(true)}
              className="inline-flex items-center gap-2 rounded-full border border-gv-border bg-gv-surface px-3 py-1.5 text-xs font-medium text-gv-text transition hover:border-gv-accent/40"
              aria-label="Revelar spoilers"
            >
              <Eye className="h-3.5 w-3.5" aria-hidden />
              Contém spoilers. Toque para revelar
            </button>
          </div>
        ) : null}
      </div>

      {isRevealed ? (
        <button
          type="button"
          onClick={() => setIsRevealed(false)}
          className="inline-flex items-center gap-1.5 text-xs text-gv-muted hover:text-gv-text"
          aria-label="Ocultar spoilers"
        >
          <EyeOff className="h-3.5 w-3.5" aria-hidden />
          Ocultar spoilers
        </button>
      ) : null}
    </div>
  )
}
