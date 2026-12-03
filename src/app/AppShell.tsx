import { Outlet } from 'react-router-dom'
import { BottomNav } from '@/shared/components/BottomNav'
import { Header } from '@/shared/components/Header'
import { Sidebar } from '@/shared/components/Sidebar'

export function AppShell() {
  return (
    <div className="flex min-h-screen bg-gv-bg text-gv-text">
      <a href="#conteudo-principal" className="gv-skip-link">
        Ir para o conteúdo
      </a>
      <Sidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <Header />
        <main
          id="conteudo-principal"
          tabIndex={-1}
          className="gv-scrollbar flex-1 overflow-y-auto px-4 py-6 pb-[calc(var(--gv-bottom-nav-height)+1.5rem)] outline-none md:px-8 md:pb-8"
        >
          <Outlet />
        </main>
      </div>
      <BottomNav />
    </div>
  )
}
