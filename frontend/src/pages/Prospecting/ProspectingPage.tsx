import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Loader2, Search } from 'lucide-react'
import { prospectingSchema, type ProspectingFormValues } from '../../schemas/forms'
import { useImport, useSearch, useSearchHistory } from '../../hooks/queries'
import { getErrorMessage } from '../../services/api'
import { PageHeader } from '../../components/ui/PageHeader'
import { FormField } from '../../components/ui/FormField'
import { DataTable } from '../../components/ui/DataTable'
import { EmptyState } from '../../components/ui/EmptyState'
import { QueryBoundary } from '../../components/ui/QueryBoundary'
import { ConfirmationDialog } from '../../components/ui/ConfirmationDialog'
import { Badge } from '../../components/ui/StatusBadge'
import { BR_STATES, btnPrimary, card, formatDate, inputCls } from '../../utils/format'
import type { ProspectingResult } from '../../types/domain'

export default function ProspectingPage() {
  const { register, handleSubmit, formState: { errors } } = useForm<ProspectingFormValues>({ resolver: zodResolver(prospectingSchema), defaultValues: { limit: 50 } })
  const search = useSearch()
  const importer = useImport()
  const history = useSearchHistory()
  const [result, setResult] = useState<ProspectingResult | null>(null)
  const [confirm, setConfirm] = useState(false)
  const [imported, setImported] = useState<number | null>(null)

  const onSubmit = (v: ProspectingFormValues) => { setImported(null); search.mutate(v, { onSuccess: setResult }) }
  const doImport = () => result && importer.mutate({ searchId: result.searchId, companies: result.companies }, { onSuccess: (r) => { setImported(r.imported); setConfirm(false); setResult(null) } })

  return (
    <>
      <PageHeader title="Prospecção" description="Encontre comércios pelo segmento e localização usando o Google Maps." />
      <form onSubmit={handleSubmit(onSubmit)} noValidate className={`${card} grid gap-4 sm:grid-cols-2 xl:grid-cols-5`}>
        <FormField label="Segmento" htmlFor="segment" error={errors.segment?.message}><input id="segment" className={inputCls} placeholder="Ex.: Restaurante" {...register('segment')} /></FormField>
        <FormField label="Estado" htmlFor="state" error={errors.state?.message}>
          <select id="state" className={inputCls} {...register('state')}><option value="">Selecione</option>{BR_STATES.map((s) => <option key={s}>{s}</option>)}</select>
        </FormField>
        <FormField label="Cidade" htmlFor="city"><input id="city" className={inputCls} {...register('city')} /></FormField>
        <FormField label="Máx. de resultados" htmlFor="limit" error={errors.limit?.message}><input id="limit" type="number" className={inputCls} {...register('limit', { valueAsNumber: true })} /></FormField>
        <div className="sm:col-span-2 xl:col-span-5">
          <button type="submit" className={btnPrimary} disabled={search.isPending}>{search.isPending ? <Loader2 size={16} className="animate-spin" /> : <Search size={16} />}Pesquisar com Google Maps</button>
        </div>
      </form>

      <div className="mt-6 space-y-4">
        {search.isPending && <p role="status" className="text-sm text-muted">Pesquisando...</p>}
        {search.isError && <p role="alert" className="rounded-lg border border-danger/40 bg-danger/10 p-3 text-sm text-danger">{getErrorMessage(search.error)}</p>}
        {importer.isError && <p role="alert" className="rounded-lg border border-danger/40 bg-danger/10 p-3 text-sm text-danger">{getErrorMessage(importer.error)}</p>}
        {imported != null && <p role="status" className="rounded-lg border border-success/40 bg-success/10 p-3 text-sm text-success">{imported} empresa(s) importada(s) com sucesso.</p>}
        {result && result.found === 0 && <EmptyState title="Nenhuma empresa encontrada" description="Ajuste o segmento ou a localização e tente novamente." />}
        {result && result.found > 0 && (
          <div className="space-y-3">
            <div className="flex items-center justify-between"><h3 className="font-semibold">{result.found} empresa(s) encontrada(s)</h3><button className={btnPrimary} onClick={() => setConfirm(true)}>Importar resultados</button></div>
            <DataTable rows={result.companies} rowKey={(c) => c.name} columns={[
              { key: 'n', header: 'Comércio', render: (c) => <div><span>{c.name}</span>{c.mapsUrl && <a className="ml-2 text-primary underline" href={c.mapsUrl} target="_blank" rel="noreferrer">Ver no Maps</a>}</div> }, { key: 's', header: 'Segmento', render: (c) => c.segment },
              { key: 'c', header: 'Cidade/UF', render: (c) => `${c.city}/${c.state}` }, { key: 'p', header: 'Telefone', render: (c) => c.phone ?? '—' }, { key: 'w', header: 'Site', render: (c) => c.website ? <a className="text-primary underline" href={c.website} target="_blank" rel="noreferrer">Abrir site</a> : 'Sem site' },
            ]} />
          </div>
        )}
      </div>

      <h3 className="mb-3 mt-10 font-semibold">Histórico de pesquisas</h3>
      <QueryBoundary query={history}>
        {(rows) => rows.length === 0 ? <EmptyState title="Nenhuma pesquisa realizada" /> : (
          <DataTable rows={rows} rowKey={(r) => r.id} columns={[
            { key: 'd', header: 'Data', render: (r) => formatDate(r.date) },
            { key: 'q', header: 'Pesquisa', render: (r) => `${r.query.segment} · ${r.query.city ? r.query.city + '/' : ''}${r.query.state}` },
            { key: 's', header: 'Status', render: (r) => <Badge tone={r.status === 'completed' ? 'green' : r.status === 'empty' ? 'gray' : 'red'}>{{ completed: 'Concluída', empty: 'Sem resultados', failed: 'Falhou' }[r.status]}</Badge> },
            { key: 'f', header: 'Encontradas', render: (r) => r.found }, { key: 'i', header: 'Importadas', render: (r) => r.imported },
          ]} />
        )}
      </QueryBoundary>

      <ConfirmationDialog open={confirm} title="Importar resultados" message={`Importar ${result?.found ?? 0} empresa(s) para o banco de dados?`} confirmLabel="Importar" loading={importer.isPending} onConfirm={doImport} onCancel={() => setConfirm(false)} />
    </>
  )
}
