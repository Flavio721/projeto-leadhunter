import { useState } from 'react'
import { useAllAudits } from '../../hooks/queries'
import { useDebounce } from '../../hooks/useDebounce'
import { PageHeader } from '../../components/ui/PageHeader'
import { SearchInput } from '../../components/ui/SearchInput'
import { FilterDropdown } from '../../components/ui/FilterDropdown'
import { DataTable } from '../../components/ui/DataTable'
import { EmptyState } from '../../components/ui/EmptyState'
import { QueryBoundary } from '../../components/ui/QueryBoundary'
import { StatusBadge } from '../../components/ui/StatusBadge'
import { Modal } from '../../components/ui/Modal'
import { AuditScoreCard, scoreColor } from '../../components/audits/AuditScoreCard'
import { formatDate, inputCls } from '../../utils/format'
import type { Audit, AuditFilters } from '../../types/domain'

const Score = ({ v }: { v: number }) => <span className="inline-flex items-center gap-2"><span className={`h-2 w-2 rounded-full ${scoreColor(v)}`} />{v}</span>

export default function AuditsPage() {
  const [company, setCompany] = useState('')
  const [f, setF] = useState<AuditFilters>({})
  const [sel, setSel] = useState<Audit | null>(null)
  const q = useAllAudits({ ...f, company: useDebounce(company) })
  return (
    <>
      <PageHeader title="Auditorias" description="Análises técnicas dos sites das empresas." />
      <div className="mb-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
        <SearchInput value={company} onChange={setCompany} placeholder="Empresa" label="Filtrar por empresa" />
        <FilterDropdown label="Status" value={f.status ?? ''} onChange={(v) => setF({ ...f, status: v as AuditFilters['status'] })} options={[{ value: 'completed', label: 'Concluída' }, { value: 'running', label: 'Em andamento' }, { value: 'failed', label: 'Falhou' }]} />
        <FilterDropdown label="Faixa de desempenho" value={f.perf ?? ''} onChange={(v) => setF({ ...f, perf: v as AuditFilters['perf'] })} options={[{ value: 'low', label: '0–49' }, { value: 'mid', label: '50–89' }, { value: 'high', label: '90–100' }]} />
        <input type="date" aria-label="De" className={inputCls} value={f.from ?? ''} onChange={(e) => setF({ ...f, from: e.target.value })} />
        <input type="date" aria-label="Até" className={inputCls} value={f.to ?? ''} onChange={(e) => setF({ ...f, to: e.target.value })} />
      </div>
      <QueryBoundary query={q}>
        {(rows) => rows.length === 0 ? <EmptyState title="Nenhuma auditoria encontrada" /> : (
          <DataTable rows={rows} rowKey={(a) => a.id} onRowClick={setSel} columns={[
            { key: 'c', header: 'Empresa', render: (a) => <span className="font-medium">{a.companyName}</span> }, { key: 'u', header: 'URL', render: (a) => a.url },
            { key: 'd', header: 'Data', render: (a) => formatDate(a.date) }, { key: 'p', header: 'Desempenho', render: (a) => <Score v={a.performance} /> },
            { key: 'a', header: 'Acessib.', render: (a) => <Score v={a.accessibility} /> }, { key: 'b', header: 'Boas práticas', render: (a) => <Score v={a.bestPractices} /> },
            { key: 's', header: 'SEO', render: (a) => <Score v={a.seo} /> }, { key: 'st', header: 'Status', render: (a) => <StatusBadge kind="audit" value={a.status} /> },
          ]} />
        )}
      </QueryBoundary>
      <Modal wide open={!!sel} title={sel ? `Auditoria · ${sel.companyName}` : ''} onClose={() => setSel(null)}>
        {sel && (
          <div className="space-y-4">
            <p className="text-sm text-muted">{sel.url} · {formatDate(sel.date)}</p>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4"><AuditScoreCard label="Desempenho" score={sel.performance} /><AuditScoreCard label="Acessibilidade" score={sel.accessibility} /><AuditScoreCard label="Boas práticas" score={sel.bestPractices} /><AuditScoreCard label="SEO" score={sel.seo} /></div>
            <div><h4 className="mb-1 text-xs text-muted">Problemas encontrados</h4><ul className="list-inside list-disc text-sm">{sel.issues.map((i) => <li key={i}>{i}</li>)}</ul></div>
            <div><h4 className="mb-1 text-xs text-muted">Recomendações técnicas</h4><ul className="list-inside list-disc text-sm">{sel.recommendations.map((i) => <li key={i}>{i}</li>)}</ul></div>
            <div><h4 className="mb-1 text-xs text-muted">Histórico desta empresa</h4>
              <ul className="text-sm">{(q.data ?? []).filter((a) => a.companyId === sel.companyId).map((a) => <li key={a.id}>{formatDate(a.date)} — Desempenho {a.performance}, SEO {a.seo}</li>)}</ul></div>
          </div>
        )}
      </Modal>
    </>
  )
}
