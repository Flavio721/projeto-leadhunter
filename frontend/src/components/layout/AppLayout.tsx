import { useState } from 'react'
import { Outlet } from 'react-router-dom'
import { Sidebar } from './Sidebar'
import { Header } from './Header'
import { isDemo } from '../../utils/demo'

export function AppLayout() {
  const [collapsed, setCollapsed] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)

  return (
    <div className="min-h-full">
      <Sidebar
        collapsed={collapsed}
        mobileOpen={mobileOpen}
        onToggleCollapse={() => setCollapsed((c) => !c)}
        onCloseMobile={() => setMobileOpen(false)}
      />
      <div className={`transition-all duration-200 ${collapsed ? 'lg:pl-[72px]' : 'lg:pl-64'}`}>
        <Header onOpenMobile={() => setMobileOpen(true)} />
        <main className="p-4 lg:p-8">
          {isDemo && <div role="note" className="mb-4 rounded-lg border border-warning/40 bg-warning/10 px-4 py-2 text-xs text-warning">Modo demonstração: os dados exibidos são fictícios e não vêm da API.</div>}
          <Outlet />
        </main>
      </div>
    </div>
  )
}
