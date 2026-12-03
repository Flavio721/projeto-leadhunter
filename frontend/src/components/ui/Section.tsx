import type { ReactNode } from 'react'
import { card } from '../../utils/format'
export function Section({ title, children }: { title: string; children: ReactNode }) {
  return <section className={card}><h3 className="mb-4 text-sm font-semibold uppercase tracking-wide text-muted">{title}</h3>{children}</section>
}
export function Field({ label, children }: { label: string; children: ReactNode }) {
  return <div><dt className="text-xs text-muted">{label}</dt><dd className="mt-0.5 text-sm">{children || '—'}</dd></div>
}
