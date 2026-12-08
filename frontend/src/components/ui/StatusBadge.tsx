import type { AuditStatus, DealStatus, OpportunityLevel, SiteStatus } from '../../types/domain'
import { dealLabels } from '../../utils/format'

const tones = {
  green: 'bg-success/15 text-success', amber: 'bg-warning/15 text-warning', red: 'bg-danger/15 text-danger',
  blue: 'bg-primary/15 text-primary', gray: 'bg-surface2 text-muted',
}
type Tone = keyof typeof tones
export function Badge({ tone, children }: { tone: Tone; children: React.ReactNode }) {
  return <span className={`inline-flex items-center whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-medium ${tones[tone]}`}>{children}</span>
}
const dealTone: Record<DealStatus, Tone> = { new: 'gray', first_contact: 'blue', responded: 'blue', meeting: 'amber', proposal: 'amber', negotiation: 'amber', won: 'green', discarded: 'red' }
const siteMap: Record<SiteStatus, [string, Tone]> = { ok: ['Informado', 'green'], slow: ['Lento', 'amber'], offline: ['Fora do ar', 'red'], none: ['Sem site', 'gray'], unknown: ['Não informado', 'gray'] }
const auditMap: Record<AuditStatus, [string, Tone]> = { completed: ['Concluída', 'green'], running: ['Em andamento', 'blue'], failed: ['Falhou', 'red'] }

export function StatusBadge(p: { kind: 'deal'; value: DealStatus } | { kind: 'site'; value: SiteStatus } | { kind: 'audit'; value: AuditStatus }) {
  if (p.kind === 'deal') return <Badge tone={dealTone[p.value]}>{dealLabels[p.value]}</Badge>
  const [label, tone] = p.kind === 'site' ? siteMap[p.value] : auditMap[p.value]
  return <Badge tone={tone}>{label}</Badge>
}
export function OpportunityBadge({ level, score }: { level: OpportunityLevel; score?: number }) {
  const m = { high: ['Alta', 'green'], medium: ['Média', 'amber'], low: ['Baixa', 'gray'] } as const
  return <Badge tone={m[level][1]}>{m[level][0]}{score != null ? ` · ${score}` : ''}</Badge>
}
