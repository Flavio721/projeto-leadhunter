import type { Company, DealStatus } from '../../types/domain'
import { dealLabels, dealOrder, formatBRL, formatDate } from '../../utils/format'
import { OpportunityBadge } from '../ui/StatusBadge'

interface Props { company: Company; onSelect: (c: Company) => void; onMove: (id: string, s: DealStatus) => void }
export function CompanyCard({ company: c, onSelect, onMove }: Props) {
  return (
    <article draggable onDragStart={(e) => e.dataTransfer.setData('text/plain', c.id)} className="cursor-grab rounded-lg border border-line bg-surface2 p-3 active:cursor-grabbing">
      <button onClick={() => onSelect(c)} className="block w-full text-left">
        <h4 className="text-sm font-medium">{c.name}</h4>
        <p className="mt-0.5 text-xs text-muted">{c.segment} · {c.city}</p>
      </button>
      <div className="mt-2 flex items-center justify-between"><OpportunityBadge level={c.opportunityLevel} score={c.opportunityScore} /><span className="text-xs text-muted">{formatBRL(c.estimatedValue)}</span></div>
      <p className="mt-2 text-xs text-muted">Próxima: {formatDate(c.nextActivity)}</p>
      <select aria-label={`Mover ${c.name}`} value={c.crmStatus} onChange={(e) => onMove(c.id, e.target.value as DealStatus)} className="mt-2 w-full rounded border border-line bg-surface px-2 py-1 text-xs">
        {dealOrder.map((s) => <option key={s} value={s}>{dealLabels[s]}</option>)}
      </select>
    </article>
  )
}
