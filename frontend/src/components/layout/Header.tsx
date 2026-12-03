import { useState } from 'react'
import { useLocation } from 'react-router-dom'
import { Bell, LogOut, Menu, Search } from 'lucide-react'
import { useAuth } from '../../contexts/AuthContext'
import { navItems } from './navigation'

export function Header({ onOpenMobile }: { onOpenMobile: () => void }) {
  const { user, logout } = useAuth()
  const { pathname } = useLocation()
  const [menuOpen, setMenuOpen] = useState(false)

  const current = navItems.find((i) => pathname.startsWith(i.to))
  const isDetail = pathname.split('/').filter(Boolean).length > 1

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center gap-4 border-b border-line bg-bg/90 px-4 backdrop-blur lg:px-8">
      <button onClick={onOpenMobile} className="rounded p-2 text-muted hover:text-ink lg:hidden" aria-label="Abrir menu">
        <Menu size={20} />
      </button>

      <div className="min-w-0">
        <h1 className="truncate text-base font-semibold">{current?.label ?? 'LeadHunter'}</h1>
        {isDetail && <p className="truncate text-xs text-muted">{current?.label} / Detalhes</p>}
      </div>

      <div className="ml-auto flex items-center gap-3">
        <label className="relative hidden md:block">
          <span className="sr-only">Pesquisa global</span>
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
          <input type="search" placeholder="Buscar empresas..." className="w-64 rounded-lg border border-line bg-surface py-2 pl-9 pr-3 text-sm placeholder:text-muted" />
        </label>

        <button className="relative rounded-lg p-2 text-muted hover:bg-surface hover:text-ink" aria-label="Notificações">
          <Bell size={18} />
        </button>

        <div className="relative">
          <button onClick={() => setMenuOpen((o) => !o)} className="flex items-center gap-2 rounded-lg p-1 hover:bg-surface" aria-haspopup="menu" aria-expanded={menuOpen} aria-label="Menu do usuário">
            <span className="grid h-8 w-8 place-items-center rounded-full bg-primary text-sm font-semibold">
              {(user?.name ?? 'U').charAt(0).toUpperCase()}
            </span>
          </button>
          {menuOpen && (
            <div role="menu" className="absolute right-0 mt-2 w-56 rounded-lg border border-line bg-surface p-2 shadow-xl">
              <div className="border-b border-line px-3 pb-2 pt-1">
                <p className="truncate text-sm font-medium">{user?.name}</p>
                <p className="truncate text-xs text-muted">{user?.email}</p>
              </div>
              <button role="menuitem" onClick={logout} className="mt-1 flex w-full items-center gap-2 rounded px-3 py-2 text-sm text-danger hover:bg-surface2">
                <LogOut size={16} /> Sair
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  )
}
