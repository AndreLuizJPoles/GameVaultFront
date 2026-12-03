import {
  Award,
  BarChart3,
  Compass,
  Home,
  Library,
  ListMusic,
  Rss,
  Trophy,
  UserRound,
} from 'lucide-react'
import { NavLink } from 'react-router-dom'
import { useCurrentUser } from '@/features/auth/hooks'

const navItems = [
  { to: '/', label: 'Início', icon: Home, end: true },
  { to: '/feed', label: 'Feed', icon: Rss, end: false },
  { to: '/explorar', label: 'Explorar', icon: Compass, end: false },
  { to: '/biblioteca', label: 'Biblioteca', icon: Library, end: false },
  { to: '/listas', label: 'Listas', icon: ListMusic, end: false },
  { to: '/rankings', label: 'Rankings', icon: Trophy, end: false },
  { to: '/estatisticas', label: 'Estatísticas', icon: BarChart3, end: false },
  { to: '/conquistas', label: 'Conquistas', icon: Award, end: false },
]

export function Sidebar() {
  const { data: user } = useCurrentUser()
  const profileTo = user?.username ? `/u/${user.username}` : '/perfil'

  return (
    <aside className="hidden md:flex md:w-[var(--gv-sidebar-width)] md:shrink-0 md:flex-col md:border-r md:border-gv-border md:bg-gv-surface">
      <div className="flex h-[var(--gv-header-height)] items-center gap-2 border-b border-gv-border px-5">
        <Library className="h-5 w-5 text-gv-accent" aria-hidden />
        <span className="font-display text-lg font-bold tracking-tight text-gv-text">
          GameVault
        </span>
      </div>

      <nav className="flex flex-1 flex-col gap-1 p-3" aria-label="Navegação principal">
        {navItems.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              [
                'flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gv-accent/40',
                isActive
                  ? 'bg-gv-elevated text-gv-accent'
                  : 'text-gv-muted hover:bg-gv-elevated/70 hover:text-gv-text',
              ].join(' ')
            }
          >
            <Icon className="h-4 w-4" aria-hidden />
            {label}
          </NavLink>
        ))}

        <NavLink
          to={profileTo}
          className={({ isActive }) =>
            [
              'flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gv-accent/40',
              isActive
                ? 'bg-gv-elevated text-gv-accent'
                : 'text-gv-muted hover:bg-gv-elevated/70 hover:text-gv-text',
            ].join(' ')
          }
        >
          <UserRound className="h-4 w-4" aria-hidden />
          Perfil
        </NavLink>
      </nav>

      <p className="px-4 pb-4 text-[11px] leading-relaxed text-gv-muted">
        Fase 5 · Refinamento
      </p>
    </aside>
  )
}
