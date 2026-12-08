import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAssignFolder, useCompanies, useFolders, useRunAudit } from '../../hooks/queries'
import { useDebounce } from '../../hooks/useDebounce'
import { PageHeader } from '../../components/ui/PageHeader'
import { SearchInput } from '../../components/ui/SearchInput'
import { FilterDropdown } from '../../components/ui/FilterDropdown'
import { DataTable } from '../../components/ui/DataTable'
import { Pagination } from '../../components/ui/Pagination'
import { EmptyState } from '../../components/ui/EmptyState'
import { QueryBoundary } from '../../components/ui/QueryBoundary'
import { OpportunityBadge, StatusBadge } from '../../components/ui/StatusBadge'
import { BR_STATES, btnGhost, inputCls } from '../../utils/format'
import { getErrorMessage } from '../../services/api'
import { Loader2, ScanSearch } from 'lucide-react'
import type { CompanyFilters } from '../../types/domain'

const yn = [{ value: 'yes', label: 'Sim' }, { value: 'no', label: 'Não' }]
export default function CompaniesPage() {
  const nav = useNavigate()
  const [f, setF] = useState<CompanyFilters>({ page: 1, pageSize: 10 })
  const [name, setName] = useState('')
  const [city, setCity] = useState('')
  const [segment, setSegment] = useState('')
  const dn = useDebounce(name), dc = useDebounce(city), ds = useDebounce(segment)
  const filters = { ...f, name: dn, city: dc, segment: ds }
  const set = (p: Partial<CompanyFilters>) => setF((o) => ({ ...o, ...p, page: 1 }))
  const q = useCompanies(filters)
  const audit = useRunAudit()
  const folders = useFolders(), assign = useAssignFolder()
  return (
    <>
      <PageHeader title="Empresas" description="Gerencie as empresas importadas." />
      {audit.isError && <p role="alert" className="mb-4 rounded-lg border border-danger/40 bg-danger/10 p-3 text-sm text-danger">{getErrorMessage(audit.error)}</p>}
      <div className="mb-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <SearchInput value={name} onChange={(v) => { setName(v); setF((o) => ({ ...o, page: 1 })) }} placeholder="Nome da empresa" label="Filtrar por nome" />
        <FilterDropdown label="Estado" value={f.state ?? ''} onChange={(v) => set({ state: v })} options={BR_STATES.map((s) => ({ value: s, label: s }))} />
        <input aria-label="Cidade" placeholder="Cidade" value={city} onChange={(e) => { setCity(e.target.value); setF((o) => ({ ...o, page: 1 })) }} className={inputCls} />
        <input aria-label="Segmento" placeholder="Segmento" value={segment} onChange={(e) => { setSegment(e.target.value); setF((o) => ({ ...o, page: 1 })) }} className={inputCls} />
        <FilterDropdown label="Possui site" value={f.hasSite ?? ''} onChange={(v) => set({ hasSite: v as CompanyFilters['hasSite'] })} options={yn} />
        <FilterDropdown label="Analisada" value={f.analyzed ?? ''} onChange={(v) => set({ analyzed: v as CompanyFilters['analyzed'] })} options={yn} />
        <FilterDropdown label="Nível de oportunidade" value={f.level ?? ''} onChange={(v) => set({ level: v as CompanyFilters['level'] })} options={[{ value: 'high', label: 'Alta' }, { value: 'medium', label: 'Média' }, { value: 'low', label: 'Baixa' }]} />
        <FilterDropdown label="Pasta" value={f.folderId ?? ''} onChange={(v) => set({ folderId: v || undefined })} options={[{ value: '__unassigned__', label: 'Sem pasta' }, ...(folders.data ?? []).map((folder) => ({ value: folder.id, label: folder.name }))]} />
      </div>
      <QueryBoundary query={q}>
        {(d) => d.items.length === 0 ? <EmptyState title="Nenhuma empresa encontrada" description="Ajuste os filtros ou importe uma lista em PDF." /> : (
          <>
            <DataTable rows={d.items} rowKey={(c) => c.id} onRowClick={(c) => nav(`/companies/${c.id}`)} columns={[
              { key: 'n', header: 'Empresa', render: (c) => <span className="font-medium">{c.name}</span> },
              { key: 'cnpj', header: 'CNPJ', render: (c) => c.cnpj ?? '—' }, { key: 'seg', header: 'Segmento', render: (c) => c.segment },
              { key: 'phone', header: 'Contato', render: (c) => c.phone ?? c.email ?? '—' },
              { key: 'city', header: 'Endereço', render: (c) => c.address ?? (c.city !== '—' ? c.city : '—') }, { key: 'uf', header: 'UF', render: (c) => c.state },
              { key: 'site', header: 'Site', render: (c) => c.website ?? '—' },
              { key: 'folder', header: 'Pasta', render: (c) => <select aria-label={`Pasta de ${c.name}`} value={c.folderId ?? ''} onClick={(e) => e.stopPropagation()} onChange={(e) => assign.mutate({ companyId: c.id, folderId: e.target.value || null })} className="max-w-40 rounded border border-line bg-surface px-2 py-1 text-sm"><option value="">Sem pasta</option>{(folders.data ?? []).map((folder) => <option key={folder.id} value={folder.id}>{folder.name}</option>)}</select> },
              { key: 'ss', header: 'Situação do site', render: (c) => <StatusBadge kind="site" value={c.siteStatus} /> },
              { key: 'perf', header: 'Desempenho', render: (c) => c.performance != null ? `${c.performance}/100` : 'Não verificado' },
              { key: 'op', header: 'Oportunidade', render: (c) => <OpportunityBadge level={c.opportunityLevel} score={c.opportunityScore} /> },
              { key: 'st', header: 'Status', render: (c) => <StatusBadge kind="deal" value={c.crmStatus} /> },
              { key: 'a', header: 'Ações', render: (c) => <div className="flex items-center gap-2"><button type="button" className="text-primary hover:underline" onClick={(e) => { e.stopPropagation(); nav(`/companies/${c.id}`) }}>Ver</button><button type="button" className={btnGhost} disabled={audit.isPending || !c.website} title={!c.website ? 'Adicione o site da empresa antes de realizar os testes' : 'Realizar testes de desempenho'} onClick={(e) => { e.stopPropagation(); if (c.website) audit.mutate({ id: c.id, url: c.website }) }}>{audit.isPending ? <Loader2 size={14} className="animate-spin" /> : <ScanSearch size={14} />}Realizar testes</button></div> },
            ]} />
            <Pagination page={d.page} pageSize={d.pageSize} total={d.total} onChange={(page) => setF((o) => ({ ...o, page }))} />
          </>
        )}
      </QueryBoundary>
    </>
  )
}
