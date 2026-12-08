import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { ExternalLink, Loader2, MessageSquarePlus, Pencil, ScanSearch, Target, Trash2 } from 'lucide-react'
import { useAddContact, useCompany, useDeleteCompany, useMoveDeal, useRunAudit, useUpdateCompany } from '../../hooks/queries'
import { editCompanySchema, type EditCompanyValues } from '../../schemas/forms'
import { getErrorMessage } from '../../services/api'
import type { Company } from '../../types/domain'
import { QueryBoundary } from '../../components/ui/QueryBoundary'
import { PageHeader } from '../../components/ui/PageHeader'
import { Field, Section } from '../../components/ui/Section'
import { Modal } from '../../components/ui/Modal'
import { ConfirmationDialog } from '../../components/ui/ConfirmationDialog'
import { FormField } from '../../components/ui/FormField'
import { OpportunityBadge, StatusBadge } from '../../components/ui/StatusBadge'
import { AuditScoreCard } from '../../components/audits/AuditScoreCard'
import { ContactForm } from '../../components/crm/ContactForm'
import { btnGhost, btnPrimary, channelLabels, formatBRL, formatDate, inputCls } from '../../utils/format'

function EditForm({ c, onDone }: { c: Company; onDone: () => void }) {
  const upd = useUpdateCompany(c.id)
  const { register, handleSubmit, formState: { errors } } = useForm<EditCompanyValues>({ resolver: zodResolver(editCompanySchema), defaultValues: { phone: c.phone, email: c.email, website: c.website ?? '', notes: c.notes } })
  return (
    <form onSubmit={handleSubmit((v) => upd.mutate({ ...v, website: v.website || null }, { onSuccess: onDone }))} className="space-y-4" noValidate>
      <FormField label="Telefone" htmlFor="phone"><input id="phone" className={inputCls} {...register('phone')} /></FormField>
      <FormField label="E-mail" htmlFor="email" error={errors.email?.message}><input id="email" className={inputCls} {...register('email')} /></FormField>
      <FormField label="Site" htmlFor="website" error={errors.website?.message}><input id="website" className={inputCls} {...register('website')} /></FormField>
      <FormField label="Observações" htmlFor="notes"><textarea id="notes" rows={3} className={inputCls} {...register('notes')} /></FormField>
      {upd.isError && <p role="alert" className="text-sm text-danger">{getErrorMessage(upd.error)}</p>}
      <button className={btnPrimary} disabled={upd.isPending}>{upd.isPending && <Loader2 size={14} className="animate-spin" />}Salvar</button>
    </form>
  )
}

export default function CompanyDetailsPage() {
  const { id = '' } = useParams()
  const nav = useNavigate()
  const q = useCompany(id)
  const audit = useRunAudit(), addContact = useAddContact(), del = useDeleteCompany(), move = useMoveDeal()
  const [modal, setModal] = useState<null | 'contact' | 'edit' | 'delete' | 'deal'>(null)
  const close = () => setModal(null)

  return (
    <QueryBoundary query={q}>
      {(c) => (
        <>
          <PageHeader title={c.name} description={`${c.segment} · ${c.city}/${c.state}`} actions={<button className={btnGhost} onClick={() => nav('/companies')}>Voltar</button>} />
          <div className="mb-6 flex flex-wrap gap-2">
            <button className={btnPrimary} disabled={audit.isPending || !c.website} title={!c.website ? 'Adicione o site da empresa antes de realizar os testes' : 'Analisar desempenho, SEO e acessibilidade'} onClick={() => c.website && audit.mutate({ id: c.id, url: c.website })}>{audit.isPending ? <Loader2 size={14} className="animate-spin" /> : <ScanSearch size={14} />}Realizar testes</button>
            <button className={btnGhost} onClick={() => setModal('edit')}><Pencil size={14} />Editar</button>
            <button className={btnGhost} onClick={() => setModal('contact')}><MessageSquarePlus size={14} />Registrar contato</button>
            <button className={btnGhost} onClick={() => setModal('deal')}><Target size={14} />Criar oportunidade comercial</button>
            <button className="inline-flex items-center gap-2 rounded-lg border border-danger/50 px-4 py-2 text-sm text-danger hover:bg-danger/10" onClick={() => setModal('delete')}><Trash2 size={14} />Excluir</button>
          </div>
          {audit.isError && <p role="alert" className="mb-4 text-sm text-danger">{getErrorMessage(audit.error)}</p>}

          <div className="grid gap-4 xl:grid-cols-2">
            <Section title="Informações gerais">
              <dl className="grid grid-cols-2 gap-4">
                <Field label="Nome">{c.name}</Field><Field label="CNPJ">{c.cnpj}</Field><Field label="Segmento">{c.segment}</Field><Field label="CNAE">{c.cnae}</Field>
                <Field label="Cidade">{c.city}</Field><Field label="Estado">{c.state}</Field><Field label="Endereço">{c.address}</Field><Field label="Telefone comercial">{c.phone}</Field><Field label="E-mail comercial">{c.email}</Field>
                <Field label="Site">{c.website}</Field>
              </dl>
            </Section>
            <Section title="Presença digital">
              <dl className="mb-4 grid grid-cols-2 gap-4">
                <Field label="Situação do site"><StatusBadge kind="site" value={c.siteStatus} /></Field>
                <Field label="Última auditoria">{formatDate(c.lastAuditAt)}</Field>
                <Field label="Acessar site">{c.website && <a href={c.website} target="_blank" rel="noreferrer noopener" className="inline-flex items-center gap-1 text-primary hover:underline">Abrir <ExternalLink size={12} /></a>}</Field>
              </dl>
              <div className="grid grid-cols-2 gap-3"><AuditScoreCard label="Desempenho" score={c.performance} /><AuditScoreCard label="SEO" score={c.seo} /><AuditScoreCard label="Acessibilidade" score={c.accessibility} /><AuditScoreCard label="Boas práticas" score={c.bestPractices} /></div>
              <h4 className="mb-1 mt-4 text-xs text-muted">Problemas identificados</h4>
              {c.issues.length ? <ul className="list-inside list-disc text-sm">{c.issues.map((i) => <li key={i}>{i}</li>)}</ul> : <p className="text-sm text-muted">Nenhum problema registrado.</p>}
            </Section>
            <Section title="Oportunidade comercial">
              <div className="mb-3"><OpportunityBadge level={c.opportunityLevel} score={c.opportunityScore} /></div>
              <h4 className="text-xs text-muted">Justificativas</h4><ul className="mb-3 list-inside list-disc text-sm">{c.justifications.map((j) => <li key={j}>{j}</li>)}</ul>
              <h4 className="text-xs text-muted">Sugestões de melhoria</h4><ul className="list-inside list-disc text-sm">{c.suggestions.map((j) => <li key={j}>{j}</li>)}</ul>
            </Section>
            <Section title="CRM">
              <dl className="mb-4 grid grid-cols-2 gap-4">
                <Field label="Status"><StatusBadge kind="deal" value={c.crmStatus} /></Field><Field label="Valor estimado">{formatBRL(c.estimatedValue)}</Field>
                <Field label="Próxima atividade">{formatDate(c.nextActivity)}</Field><Field label="Observações">{c.notes}</Field>
              </dl>
              <h4 className="mb-2 text-xs text-muted">Histórico de contatos</h4>
              {c.contacts.length ? <ul className="space-y-2">{c.contacts.map((k) => <li key={k.id} className="rounded-lg bg-surface2 p-3 text-sm"><span className="text-xs text-muted">{formatDate(k.date)} · {channelLabels[k.channel]}</span><p>{k.summary}</p></li>)}</ul> : <p className="text-sm text-muted">Nenhum contato registrado.</p>}
            </Section>
          </div>

          <Modal open={modal === 'contact'} title="Registrar contato" onClose={close}>
            <ContactForm loading={addContact.isPending} error={addContact.isError ? getErrorMessage(addContact.error) : undefined} onSubmit={(v) => addContact.mutate({ companyId: c.id, ...v }, { onSuccess: close })} />
          </Modal>
          <Modal open={modal === 'edit'} title="Editar informações" onClose={close}><EditForm c={c} onDone={close} /></Modal>
          <ConfirmationDialog open={modal === 'deal'} title="Adicionar ao CRM" message="A empresa será incluída na etapa “Primeira mensagem” do funil." loading={move.isPending} onCancel={close} onConfirm={() => move.mutate({ id: c.id, status: 'first_contact' }, { onSuccess: close })} />
          <ConfirmationDialog open={modal === 'delete'} danger title="Excluir empresa" message={`Excluir “${c.name}” e todo o seu histórico? Esta ação não pode ser desfeita.`} confirmLabel="Excluir" loading={del.isPending} onCancel={close} onConfirm={() => del.mutate(c.id, { onSuccess: () => nav('/companies') })} />
          {del.isError && modal === 'delete' && <p role="alert" className="mt-2 text-sm text-danger">{getErrorMessage(del.error)}</p>}
        </>
      )}
    </QueryBoundary>
  )
}
