import { BarChart3, Building2, KanbanSquare, LayoutDashboard, ScanSearch, Search, Settings, type LucideIcon } from 'lucide-react'

export interface NavItem { to: string; label: string; icon: LucideIcon }
export const navItems: NavItem[] = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/prospecting', label: 'Prospecção', icon: Search },
  { to: '/companies', label: 'Empresas', icon: Building2 },
  { to: '/audits', label: 'Auditorias', icon: ScanSearch },
  { to: '/crm', label: 'CRM', icon: KanbanSquare },
  { to: '/settings', label: 'Configurações', icon: Settings },
]
export const BrandIcon = BarChart3
