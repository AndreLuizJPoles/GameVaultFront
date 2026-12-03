import { Library } from 'lucide-react'
import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'

interface AuthLayoutProps {
  title: string
  subtitle: string
  children: ReactNode
}

export function AuthLayout({ title, subtitle, children }: AuthLayoutProps) {
  return (
    <div className="relative min-h-screen overflow-hidden bg-gv-bg">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,_rgba(102,192,244,0.12),_transparent_55%),radial-gradient(ellipse_at_bottom_right,_rgba(167,139,250,0.1),_transparent_45%)]"
      />

      <div className="relative mx-auto flex min-h-screen w-full max-w-md flex-col justify-center px-4 py-10">
        <Link to="/login" className="mb-8 flex items-center justify-center gap-2">
          <Library className="h-6 w-6 text-gv-accent" aria-hidden />
          <span className="font-display text-2xl font-bold tracking-tight">GameVault</span>
        </Link>

        <div className="rounded-2xl border border-gv-border bg-gv-surface/90 p-6 shadow-[0_20px_60px_rgba(0,0,0,0.35)] backdrop-blur">
          <h1 className="font-display text-2xl font-semibold text-gv-text">{title}</h1>
          <p className="mt-1 text-sm text-gv-muted">{subtitle}</p>
          <div className="mt-6">{children}</div>
        </div>
      </div>
    </div>
  )
}
