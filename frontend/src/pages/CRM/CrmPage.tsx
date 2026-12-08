import { useState } from 'react'
import { LayoutGrid, Table2 } from 'lucide-react'
import { useAddContact, useCompanies, useFolders, useMoveDeal } from '../../hooks/queries'
import { getErrorMessage } from '../../services/api'
import type { Company, DealStatus } from '../../types/domain'
import { PageHeader } from '../../components/ui/PageHeader'
import { QueryBoundary } from '../../components/ui/QueryBoundary'
import { DataTable } from '../../components/ui/DataTable'
import { Modal } from '../../components/ui/Modal'
import { OpportunityBadge, StatusBadge } from '../../components/ui/StatusBadge'
import { KanbanBoard } from '../../components/crm/KanbanBoard'
import { ContactForm } from '../../components/crm/ContactForm'
import { btnGhost, channelLabels, formatBRL, formatDate } from '../../utils/format'

export default function CrmPage() {
  const [folderId, setFolderId] = useState('')
  const folders = useFolders()
  const q = useCompanies({ page: 1, pageSize: 200, folderId: folderId || undefined })
  const move = useMoveDeal(), add = useAddContact()
  const [view, setView] = useState<'kanban' | 'table'>('kanban')
  const [selId, setSelId] = useState<string | null>(null)
  return (
    <>
      <PageHeader title="CRM" description="Acompanhe as oportunidades comerciais." actions={
        <div className="flex gap-2">
          <select aria-label="Filtrar CRM por pasta" value={folderId} onChange={(e) => { setFolderId(e.target.value); setSelId(null) }} className="max-w-52 rounded-lg border border-line bg-surface px-3 py-2 text-sm">
            <option value="">Todas as pastas</option><option value="__unassigned__">Sem pasta</option>
            {(folders.data ?? []).map((folder) => <option key={folder.id} value={folder.id}>{folder.name}</option>)}
          </select>
          <button className={btnGhost} aria-pressed={view === 'kanban'} onClick={() => setView('kanban')}><LayoutGrid size={14} />Kanban</button>
          <button className={btnGhost} aria-pressed={view === 'table'} onClick={() => setView('table')}><Table2 size={14} />Tabela</button>
        </div>} />
      {folders.isError && <p role="alert" className="mb-3 text-sm text-danger">Não foi possível carregar as pastas para filtrar o CRM.</p>}
      {move.isError && <p role="alert" className="mb-3 text-sm text-danger">{getErrorMessage(move.error)}</p>}
      <QueryBoundary query={q}>
        {(d) => {
          const sel = d.items.find((c) => c.id === selId) ?? null
          const onMove = (id: string, status: DealStatus) => move.mutate({ id, status })
          return (
            <>
              {view === 'kanban' ? <KanbanBoard companies={d.items} onMove={onMove} onSelect={(c: Company) => setSelId(c.id)} /> : (
                <DataTable rows={d.items} rowKey={(c) => c.id} onRowClick={(c) => setSelId(c.id)} columns={[
                  { key: 'n', header: 'Empresa', render: (c) => c.name }, { key: 's', header: 'Segmento', render: (c) => c.segment }, { key: 'ci', header: 'Cidade', render: (c) => c.city },
                  { key: 'o', header: 'Oportunidade', render: (c) => <OpportunityBadge level={c.opportunityLevel} score={c.opportunityScore} /> },
                  { key: 'v', header: 'Valor', render: (c) => formatBRL(c.estimatedValue) }, { key: 'st', header: 'Status', render: (c) => <StatusBadge kind="deal" value={c.crmStatus} /> },
                  { key: 'p', header: 'Próxima atividade', render: (c) => formatDate(c.nextActivity) },
                ]} />
              )}
              <Modal wide open={!!sel} title={sel?.name ?? ''} onClose={() => setSelId(null)}>
                {sel && (
                  <div className="grid gap-6 md:grid-cols-2">
                    <div className="space-y-3 text-sm">
                      <p className="text-muted">{sel.segment} · {sel.city}/{sel.state}</p>
                      <p>Status: <StatusBadge kind="deal" value={sel.crmStatus} /></p>
                      <p>Valor estimado: {formatBRL(sel.estimatedValue)}</p>
                      <p>Próxima atividade: {formatDate(sel.nextActivity)}</p>
                      <p>Observações: {sel.notes || '—'}</p>
                      <h4 className="pt-2 text-xs text-muted">Histórico de contatos</h4>
                      {sel.contacts.length ? sel.contacts.map((k) => <p key={k.id} className="rounded-lg bg-surface2 p-2">{formatDate(k.date)} · {channelLabels[k.channel]} — {k.summary}</p>) : <p className="text-muted">Nenhum contato.</p>}
                    </div>
                    <div><h4 className="mb-3 text-sm font-semibold">Registrar interação</h4>
                      <ContactForm loading={add.isPending} error={add.isError ? getErrorMessage(add.error) : undefined} onSubmit={(v) => add.mutate({ companyId: sel.id, ...v })} /></div>
                  </div>
                )}
              </Modal>
            </>
          )
        }}
      </QueryBoundary>
    </>
  )
}
