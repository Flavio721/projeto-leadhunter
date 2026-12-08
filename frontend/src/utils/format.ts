import type { Channel, DealStatus } from '../types/domain'
export const formatDate = (iso?: string) => (iso ? new Date(iso).toLocaleDateString('pt-BR') : '—')
export const formatBRL = (v?: number) => (v == null ? '—' : v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }))
export const BR_STATES = ['AC','AL','AP','AM','BA','CE','DF','ES','GO','MA','MT','MS','MG','PA','PB','PR','PE','PI','RJ','RN','RS','RO','RR','SC','SP','SE','TO']
export const dealLabels: Record<DealStatus, string> = { new: 'Novo', first_contact: 'Primeira mensagem', responded: 'Respondeu', meeting: 'Reunião marcada', proposal: 'Proposta enviada', negotiation: 'Negociação', won: 'Venda concluída', discarded: 'Perdida' }
export const dealOrder: DealStatus[] = ['new', 'first_contact', 'responded', 'meeting', 'proposal', 'negotiation', 'won', 'discarded']
export const channelLabels: Record<Channel, string> = { phone: 'Telefone', email: 'E-mail', whatsapp: 'WhatsApp (manual)', meeting: 'Reunião', other: 'Outro' }
export const inputCls = 'w-full rounded-lg border border-line bg-surface px-3 py-2 text-sm placeholder:text-muted'
export const btnPrimary = 'inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold hover:bg-primary-hover disabled:opacity-60'
export const btnGhost = 'inline-flex items-center justify-center gap-2 rounded-lg border border-line px-4 py-2 text-sm font-medium text-ink hover:bg-surface2 disabled:opacity-60'
export const card = 'rounded-xl border border-line bg-surface p-5'
