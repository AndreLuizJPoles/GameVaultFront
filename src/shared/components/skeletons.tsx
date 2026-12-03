export function GameCardSkeleton() {
  return (
    <div className="overflow-hidden rounded-[var(--gv-radius)] border border-gv-border bg-gv-surface animate-pulse">
      <div className="aspect-[3/4] bg-gv-elevated" />
      <div className="space-y-2 p-3">
        <div className="h-4 w-3/4 rounded bg-gv-elevated" />
        <div className="h-3 w-1/2 rounded bg-gv-elevated" />
      </div>
    </div>
  )
}

export function GameGridSkeleton({ count = 8 }: { count?: number }) {
  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
      {Array.from({ length: count }).map((_, index) => (
        <GameCardSkeleton key={index} />
      ))}
    </div>
  )
}

export function AuthFormSkeleton() {
  return (
    <div className="w-full max-w-md space-y-4 animate-pulse">
      <div className="h-8 w-40 rounded bg-gv-elevated" />
      <div className="h-4 w-64 rounded bg-gv-elevated" />
      <div className="h-11 w-full rounded-xl bg-gv-elevated" />
      <div className="h-11 w-full rounded-xl bg-gv-elevated" />
      <div className="h-11 w-full rounded-xl bg-gv-elevated" />
    </div>
  )
}

export function GameDetailSkeleton() {
  return (
    <div className="animate-pulse space-y-6">
      <div className="h-56 w-full rounded-2xl bg-gv-elevated md:h-72" />
      <div className="space-y-3">
        <div className="h-8 w-2/3 rounded bg-gv-elevated" />
        <div className="h-4 w-1/3 rounded bg-gv-elevated" />
        <div className="flex gap-2">
          <div className="h-6 w-20 rounded-full bg-gv-elevated" />
          <div className="h-6 w-24 rounded-full bg-gv-elevated" />
        </div>
      </div>
      <div className="grid gap-4 md:grid-cols-[1fr_280px]">
        <div className="space-y-2 rounded-2xl border border-gv-border bg-gv-surface p-4">
          <div className="h-4 w-full rounded bg-gv-elevated" />
          <div className="h-4 w-5/6 rounded bg-gv-elevated" />
          <div className="h-4 w-4/6 rounded bg-gv-elevated" />
        </div>
        <div className="h-48 rounded-2xl border border-gv-border bg-gv-surface" />
      </div>
    </div>
  )
}

export function LibraryRowSkeleton() {
  return (
    <div className="flex gap-3 rounded-2xl border border-gv-border bg-gv-surface p-3 animate-pulse">
      <div className="h-24 w-16 shrink-0 rounded-lg bg-gv-elevated" />
      <div className="flex-1 space-y-2 py-1">
        <div className="h-4 w-1/2 rounded bg-gv-elevated" />
        <div className="h-3 w-1/3 rounded bg-gv-elevated" />
        <div className="h-3 w-2/3 rounded bg-gv-elevated" />
      </div>
    </div>
  )
}
