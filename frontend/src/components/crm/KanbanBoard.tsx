import type { Company, DealStatus } from '../../types/domain'
import { dealLabels, dealOrder } from '../../utils/format'
import { CompanyCard } from '../companies/CompanyCard'

interface Props { companies: Company[]; onMove: (id: string, s: DealStatus) => void; onSelect: (c: Company) => void }
export function KanbanBoard({ companies, onMove, onSelect }: Props) {
  return (
    <div className="flex gap-4 overflow-x-auto pb-4">
      {dealOrder.map((s) => {
        const items = companies.filter((c) => c.crmStatus === s)
        return (
          <section key={s} aria-label={dealLabels[s]} onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => { const id = e.dataTransfer.getData('text/plain'); if (id) onMove(id, s) }}
            className="w-72 shrink-0 rounded-xl border border-line bg-surface p-3">
            <h3 className="mb-3 flex items-center justify-between text-sm font-semibold">{dealLabels[s]}<span className="rounded-full bg-surface2 px-2 text-xs text-muted">{items.length}</span></h3>
            <div className="min-h-[80px] space-y-2">
              {items.map((c) => <CompanyCard key={c.id} company={c} onSelect={onSelect} onMove={onMove} />)}
            </div>
          </section>
        )
      })}
    </div>
  )
}
