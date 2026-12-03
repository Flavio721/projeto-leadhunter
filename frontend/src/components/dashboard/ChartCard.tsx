import type { ReactElement } from 'react'
import { ResponsiveContainer } from 'recharts'
import { card } from '../../utils/format'
export function ChartCard({ title, children }: { title: string; children: ReactElement }) {
  return <div className={card}><h3 className="mb-4 text-sm font-semibold">{title}</h3><div className="h-64"><ResponsiveContainer width="100%" height="100%">{children}</ResponsiveContainer></div></div>
}
