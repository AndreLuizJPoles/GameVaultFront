import { useId } from 'react'

interface ScoreDialProps {
  value: number | null
  onChange: (value: number) => void
  disabled?: boolean
  label?: string
}

export function ScoreDial({
  value,
  onChange,
  disabled = false,
  label = 'Sua nota',
}: ScoreDialProps) {
  const inputId = useId()
  const display = value == null ? '—' : value.toFixed(1)
  const percent = value == null ? 0 : (value / 10) * 100

  const handleChange = (raw: string) => {
    const next = Number(raw)
    if (Number.isNaN(next)) return
    onChange(Math.min(10, Math.max(0, Math.round(next * 10) / 10)))
  }

  return (
    <div className="space-y-3 rounded-2xl border border-gv-border bg-gv-surface p-4">
      <div className="flex items-end justify-between gap-3">
        <label htmlFor={inputId} className="text-sm font-medium text-gv-text">
          {label}
        </label>
        <p className="font-display text-3xl font-bold tabular-nums text-gv-accent">{display}</p>
      </div>

      <div className="relative h-2 overflow-hidden rounded-full bg-gv-elevated">
        <div
          className="absolute inset-y-0 left-0 rounded-full bg-gradient-to-r from-gv-accent-soft to-gv-accent transition-[width]"
          style={{ width: `${percent}%` }}
          aria-hidden
        />
      </div>

      <input
        id={inputId}
        type="range"
        min={0}
        max={10}
        step={0.5}
        value={value ?? 0}
        disabled={disabled}
        onChange={(event) => handleChange(event.target.value)}
        aria-valuemin={0}
        aria-valuemax={10}
        aria-valuenow={value ?? 0}
        aria-label={label}
        className="w-full accent-gv-accent disabled:opacity-50"
      />

      <div className="flex justify-between text-[11px] text-gv-muted">
        <span>0</span>
        <span>5</span>
        <span>10</span>
      </div>
    </div>
  )
}
