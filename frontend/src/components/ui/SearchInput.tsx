import { Search } from 'lucide-react'
import { inputCls } from '../../utils/format'
export function SearchInput({ value, onChange, placeholder = 'Buscar...', label = 'Buscar' }: { value: string; onChange: (v: string) => void; placeholder?: string; label?: string }) {
  return (
    <label className="relative block">
      <span className="sr-only">{label}</span>
      <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
      <input type="search" value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} className={`${inputCls} pl-9`} />
    </label>
  )
}
