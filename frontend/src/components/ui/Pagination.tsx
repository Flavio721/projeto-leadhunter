import { ChevronLeft, ChevronRight } from 'lucide-react'
import { btnGhost } from '../../utils/format'
export function Pagination({ page, pageSize, total, onChange }: { page: number; pageSize: number; total: number; onChange: (p: number) => void }) {
  const pages = Math.max(1, Math.ceil(total / pageSize))
  return (
    <nav aria-label="Paginação" className="flex items-center justify-between pt-4 text-sm text-muted">
      <span>{total} resultado(s) · página {page} de {pages}</span>
      <div className="flex gap-2">
        <button className={btnGhost} disabled={page <= 1} onClick={() => onChange(page - 1)} aria-label="Página anterior"><ChevronLeft size={16} /></button>
        <button className={btnGhost} disabled={page >= pages} onClick={() => onChange(page + 1)} aria-label="Próxima página"><ChevronRight size={16} /></button>
      </div>
    </nav>
  )
}
