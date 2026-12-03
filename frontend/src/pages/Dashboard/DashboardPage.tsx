import { Bar, BarChart, CartesianGrid, Cell, Line, LineChart, Pie, PieChart, Tooltip, XAxis, YAxis, Legend } from 'recharts'
import { Building2, CheckCircle2, Flame, Globe2, Handshake, PhoneCall, ScanSearch } from 'lucide-react'
import { useDashboard } from '../../hooks/queries'
import { QueryBoundary } from '../../components/ui/QueryBoundary'
import { PageHeader } from '../../components/ui/PageHeader'
import { MetricCard } from '../../components/dashboard/MetricCard'
import { ChartCard } from '../../components/dashboard/ChartCard'
import { ActivityTimeline } from '../../components/dashboard/ActivityTimeline'
import { card } from '../../utils/format'

const COLORS = ['#3B82F6', '#22C55E', '#F59E0B', '#EF4444', '#8B5CF6', '#06B6D4', '#EC4899', '#84CC16']
const axis = { stroke: '#94A3B8', fontSize: 12 }
const tip = { contentStyle: { background: '#1E293B', border: '1px solid #293548', borderRadius: 8 } }

export default function DashboardPage() {
  const q = useDashboard()
  return (
    <>
      <PageHeader title="Dashboard" description="Visão geral da prospecção e do funil comercial." />
      <QueryBoundary query={q}>
        {(d) => (
          <div className="space-y-6">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <MetricCard label="Empresas cadastradas" value={d.metrics.total} icon={Building2} />
              <MetricCard label="Sem site" value={d.metrics.noSite} icon={Globe2} tone="text-warning" />
              <MetricCard label="Analisadas" value={d.metrics.analyzed} icon={ScanSearch} />
              <MetricCard label="Alta prioridade" value={d.metrics.highPriority} icon={Flame} tone="text-danger" />
              <MetricCard label="Contatadas" value={d.metrics.contacted} icon={PhoneCall} />
              <MetricCard label="Em negociação" value={d.metrics.negotiating} icon={Handshake} tone="text-warning" />
              <MetricCard label="Clientes conquistados" value={d.metrics.won} icon={CheckCircle2} tone="text-success" />
            </div>
            <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
              <ChartCard title="Empresas encontradas por período">
                <LineChart data={d.foundByPeriod}><CartesianGrid stroke="#293548" strokeDasharray="3 3" /><XAxis dataKey="label" {...axis} /><YAxis {...axis} /><Tooltip {...tip} /><Line dataKey="value" name="Empresas" stroke="#3B82F6" strokeWidth={2} /></LineChart>
              </ChartCard>
              <ChartCard title="Distribuição por segmento">
                <PieChart><Pie data={d.bySegment} dataKey="value" nameKey="name" innerRadius={50} outerRadius={85}>{d.bySegment.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}</Pie><Tooltip {...tip} /><Legend wrapperStyle={{ fontSize: 11 }} /></PieChart>
              </ChartCard>
              <ChartCard title="Distribuição geográfica (UF)">
                <BarChart data={d.byState}><CartesianGrid stroke="#293548" strokeDasharray="3 3" /><XAxis dataKey="name" {...axis} /><YAxis {...axis} /><Tooltip {...tip} /><Bar dataKey="value" name="Empresas" fill="#3B82F6" radius={[4, 4, 0, 0]} /></BarChart>
              </ChartCard>
              <ChartCard title="Evolução das negociações">
                <LineChart data={d.dealsEvolution}><CartesianGrid stroke="#293548" strokeDasharray="3 3" /><XAxis dataKey="label" {...axis} /><YAxis {...axis} /><Tooltip {...tip} /><Legend /><Line dataKey="negotiation" name="Negociação" stroke="#F59E0B" strokeWidth={2} /><Line dataKey="won" name="Conquistados" stroke="#22C55E" strokeWidth={2} /></LineChart>
              </ChartCard>
              <ChartCard title="Conversão comercial">
                <BarChart data={d.conversion} layout="vertical"><CartesianGrid stroke="#293548" strokeDasharray="3 3" /><XAxis type="number" {...axis} /><YAxis type="category" dataKey="stage" width={90} {...axis} /><Tooltip {...tip} /><Bar dataKey="value" name="Empresas" fill="#22C55E" radius={[0, 4, 4, 0]} /></BarChart>
              </ChartCard>
              <div className={card}><h3 className="mb-4 text-sm font-semibold">Atividades recentes</h3><ActivityTimeline items={d.activities} /></div>
            </div>
          </div>
        )}
      </QueryBoundary>
    </>
  )
}
