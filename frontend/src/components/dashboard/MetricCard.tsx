import type { LucideIcon } from 'lucide-react'
import { card } from '../../utils/format'
export function MetricCard({ label, value, icon: Icon, tone = 'text-primary' }: { label: string; value: number; icon: LucideIcon; tone?: string }) {
  return (
    <div className={`${card} flex items-center gap-4`}>
      <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-surface2 ${tone}`}><Icon size={20} /></span>
      <div><p className="text-2xl font-semibold">{value}</p><p className="text-xs text-muted">{label}</p></div>
    </div>
  )
}
