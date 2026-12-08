import { BarChart3, Building2, FileUp, FolderOpen, KanbanSquare, LayoutDashboard, ScanSearch, Settings, type LucideIcon } from 'lucide-react'

export interface NavItem { to: string; label: string; icon: LucideIcon }
export const navItems: NavItem[] = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/import-pdf', label: 'Importar PDF', icon: FileUp },
  { to: '/companies', label: 'Empresas', icon: Building2 },
  { to: '/folders', label: 'Pastas', icon: FolderOpen },
  { to: '/audits', label: 'Auditorias', icon: ScanSearch },
  { to: '/crm', label: 'CRM', icon: KanbanSquare },
  { to: '/settings', label: 'Configurações', icon: Settings },
]
export const BrandIcon = BarChart3
