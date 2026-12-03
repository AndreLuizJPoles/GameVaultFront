import { useEffect, useRef, useState } from 'react'
import {
  Award,
  BarChart3,
  Compass,
  Home,
  Library,
  ListMusic,
  MoreHorizontal,
  Rss,
  Trophy,
  UserRound,
} from 'lucide-react'
import { NavLink, useLocation } from 'react-router-dom'
import { useCurrentUser } from '@/features/auth/hooks'

const primaryItems = [
  { to: '/', label: 'Início', icon: Home, end: true },
  { to: '/feed', label: 'Feed', icon: Rss, end: false },
  { to: '/explorar', label: 'Explorar', icon: Compass, end: false },
]

export function BottomNav() {
  const location = useLocation()
  const { data: user } = useCurrentUser()
  const [isMoreOpen, setIsMoreOpen] = useState(false)
  const moreRef = useRef<HTMLDivElement>(null)

  const profileTo = user?.username ? `/u/${user.username}` : '/perfil'

  const moreItems = [
    { to: '/biblioteca', label: 'Biblioteca', icon: Library },
    { to: '/listas', label: 'Listas', icon: ListMusic },
    { to: '/rankings', label: 'Rankings', icon: Trophy },
    { to: '/estatisticas', label: 'Estatísticas', icon: BarChart3 },
    { to: '/conquistas', label: 'Conquistas', icon: Award },
    { to: profileTo, label: 'Perfil', icon: UserRound },
  ]

  const isMoreActive = moreItems.some((item) =>
    location.pathname === item.to || location.pathname.startsWith(`${item.to}/`),
  )

  useEffect(() => {
    setIsMoreOpen(false)
  }, [location.pathname])

  useEffect(() => {
    if (!isMoreOpen) return

    const handlePointerDown = (event: MouseEvent) => {
      if (!moreRef.current?.contains(event.target as Node)) {
        setIsMoreOpen(false)
      }
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setIsMoreOpen(false)
    }

    document.addEventListener('mousedown', handlePointerDown)
    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('mousedown', handlePointerDown)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [isMoreOpen])

  return (
    <nav
      className="fixed inset-x-0 bottom-0 z-30 flex h-[var(--gv-bottom-nav-height)] items-stretch border-t border-gv-border bg-gv-surface/95 backdrop-blur md:hidden"
      aria-label="Navegação inferior"
    >
      {primaryItems.map(({ to, label, icon: Icon, end }) => (
        <NavLink
          key={to}
          to={to}
          end={end}
          aria-label={label}
          className={({ isActive }) =>
            [
              'flex flex-1 flex-col items-center justify-center gap-1 text-xs font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-gv-accent/50',
              isActive ? 'text-gv-accent' : 'text-gv-muted',
            ].join(' ')
          }
        >
          <Icon className="h-5 w-5" aria-hidden />
          {label}
        </NavLink>
      ))}

      <div className="relative flex flex-1" ref={moreRef}>
        <button
          type="button"
          onClick={() => setIsMoreOpen((open) => !open)}
          aria-expanded={isMoreOpen}
          aria-haspopup="menu"
          aria-label="Abrir menu Mais"
          className={[
            'flex w-full flex-col items-center justify-center gap-1 text-xs font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-gv-accent/50',
            isMoreActive || isMoreOpen ? 'text-gv-accent' : 'text-gv-muted',
          ].join(' ')}
        >
          <MoreHorizontal className="h-5 w-5" aria-hidden />
          Mais
        </button>

        {isMoreOpen ? (
          <div
            role="menu"
            aria-label="Mais páginas"
            className="absolute bottom-[calc(100%+0.5rem)] right-2 max-h-[70vh] w-48 overflow-y-auto rounded-xl border border-gv-border bg-gv-elevated shadow-xl gv-scrollbar"
          >
            {moreItems.map(({ to, label, icon: Icon }) => (
              <NavLink
                key={to}
                to={to}
                role="menuitem"
                aria-label={label}
                className={({ isActive }) =>
                  [
                    'flex items-center gap-2 px-3 py-2.5 text-sm transition focus-visible:outline-none focus-visible:bg-gv-surface focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-gv-accent/40',
                    isActive
                      ? 'bg-gv-surface text-gv-accent'
                      : 'text-gv-text hover:bg-gv-surface',
                  ].join(' ')
                }
              >
                <Icon className="h-4 w-4" aria-hidden />
                {label}
              </NavLink>
            ))}
          </div>
        ) : null}
      </div>
    </nav>
  )
}
