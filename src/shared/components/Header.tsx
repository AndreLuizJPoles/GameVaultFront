import { useEffect, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { Award, BarChart3, LogOut, Search, Settings, UserRound } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { useCurrentUser, useLogout } from '@/features/auth/hooks'
import { NotificationBell } from '@/features/notifications/components/NotificationBell'
import { UserAvatar } from '@/shared/components/UserAvatar'

export function Header() {
  const navigate = useNavigate()
  const { data: user } = useCurrentUser()
  const logoutMutation = useLogout()
  const [query, setQuery] = useState('')
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const menuRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!isMenuOpen) return

    const handlePointerDown = (event: MouseEvent) => {
      if (!menuRef.current?.contains(event.target as Node)) {
        setIsMenuOpen(false)
      }
    }

    document.addEventListener('mousedown', handlePointerDown)
    return () => document.removeEventListener('mousedown', handlePointerDown)
  }, [isMenuOpen])

  const displayName =
    user?.profile?.display_name || user?.username || 'Usuário'

  const handleSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const trimmed = query.trim()
    if (!trimmed) {
      navigate('/explorar')
      return
    }
    navigate(`/explorar?q=${encodeURIComponent(trimmed)}`)
    setQuery('')
  }

  const handleLogout = async () => {
    setIsMenuOpen(false)
    await logoutMutation.mutateAsync()
    navigate('/login', { replace: true })
  }

  return (
    <header className="sticky top-0 z-30 flex h-[var(--gv-header-height)] items-center gap-3 border-b border-gv-border bg-gv-bg/90 px-4 backdrop-blur md:px-6">
      <form
        onSubmit={handleSearch}
        className="relative mx-auto flex w-full max-w-xl items-center"
        role="search"
      >
        <Search
          className="pointer-events-none absolute left-3 h-4 w-4 text-gv-muted"
          aria-hidden
        />
        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Buscar jogos..."
          aria-label="Buscar jogos"
          className="w-full rounded-xl border border-gv-border bg-gv-surface py-2.5 pl-10 pr-3 text-sm text-gv-text outline-none transition placeholder:text-gv-muted focus:border-gv-accent/60 focus:ring-2 focus:ring-gv-accent/20"
        />
      </form>

      <NotificationBell />

      <div className="relative shrink-0" ref={menuRef}>
        <button
          type="button"
          onClick={() => setIsMenuOpen((open) => !open)}
          aria-expanded={isMenuOpen}
          aria-haspopup="menu"
          aria-label="Menu do usuário"
          className="flex items-center gap-2 rounded-xl border border-gv-border bg-gv-surface px-3 py-2 text-sm text-gv-text transition hover:border-gv-accent/40"
        >
          <UserAvatar
            name={displayName}
            src={user?.profile?.avatar_url}
            size="sm"
          />
          <span className="hidden max-w-[120px] truncate sm:inline">{displayName}</span>
        </button>

        {isMenuOpen ? (
          <div
            role="menu"
            className="absolute right-0 mt-2 w-52 overflow-hidden rounded-xl border border-gv-border bg-gv-elevated shadow-xl"
          >
            <div className="border-b border-gv-border px-3 py-2">
              <p className="truncate text-sm font-medium text-gv-text">{displayName}</p>
              <p className="truncate text-xs text-gv-muted">@{user?.username}</p>
            </div>
            {user?.username ? (
              <Link
                to={`/u/${user.username}`}
                role="menuitem"
                onClick={() => setIsMenuOpen(false)}
                className="flex w-full items-center gap-2 px-3 py-2.5 text-left text-sm text-gv-text transition hover:bg-gv-surface"
              >
                <UserRound className="h-4 w-4 text-gv-accent" aria-hidden />
                Meu perfil
              </Link>
            ) : null}
            <Link
              to="/estatisticas"
              role="menuitem"
              onClick={() => setIsMenuOpen(false)}
              className="flex w-full items-center gap-2 px-3 py-2.5 text-left text-sm text-gv-text transition hover:bg-gv-surface focus-visible:outline-none focus-visible:bg-gv-surface"
            >
              <BarChart3 className="h-4 w-4 text-gv-accent" aria-hidden />
              Estatísticas
            </Link>
            <Link
              to="/conquistas"
              role="menuitem"
              onClick={() => setIsMenuOpen(false)}
              className="flex w-full items-center gap-2 px-3 py-2.5 text-left text-sm text-gv-text transition hover:bg-gv-surface focus-visible:outline-none focus-visible:bg-gv-surface"
            >
              <Award className="h-4 w-4 text-gv-accent" aria-hidden />
              Conquistas
            </Link>
            <Link
              to="/perfil"
              role="menuitem"
              onClick={() => setIsMenuOpen(false)}
              className="flex w-full items-center gap-2 px-3 py-2.5 text-left text-sm text-gv-text transition hover:bg-gv-surface focus-visible:outline-none focus-visible:bg-gv-surface"
            >
              <Settings className="h-4 w-4 text-gv-accent" aria-hidden />
              Configurações
            </Link>
            <button
              type="button"
              role="menuitem"
              onClick={handleLogout}
              disabled={logoutMutation.isPending}
              className="flex w-full items-center gap-2 px-3 py-2.5 text-left text-sm text-gv-danger transition hover:bg-gv-surface"
            >
              <LogOut className="h-4 w-4" aria-hidden />
              {logoutMutation.isPending ? 'Saindo...' : 'Sair'}
            </button>
          </div>
        ) : null}
      </div>
    </header>
  )
}
