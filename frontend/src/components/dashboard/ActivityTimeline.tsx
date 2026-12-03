import type { Activity } from '../../types/domain'
import { formatDate } from '../../utils/format'
export function ActivityTimeline({ items }: { items: Activity[] }) {
  if (!items.length) return <p className="text-sm text-muted">Nenhuma atividade recente.</p>
  return (
    <ol className="space-y-4 border-l border-line pl-4">
      {items.map((a) => (
        <li key={a.id} className="relative">
          <span className="absolute -left-[21px] top-1.5 h-2.5 w-2.5 rounded-full bg-primary" />
          <p className="text-sm">{a.text}</p><p className="text-xs text-muted">{formatDate(a.date)}</p>
        </li>
      ))}
    </ol>
  )
}
