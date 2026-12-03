// DADOS DE DEMONSTRAÇÃO — ativos apenas com VITE_USE_DEMO=true. Nunca usar em produção.
import type { Activity, Audit, AuditFilters, Company, CompanyFilters, ContactInput, DashboardData, DealStatus, FoundCompany, OpportunityLevel, Paginated, ProspectingQuery, ProspectingResult, SearchRecord, SiteStatus } from '../types/domain'

export const isDemo = import.meta.env.VITE_USE_DEMO === 'true'
const segs = ['Restaurante', 'Clínica odontológica', 'Escritório de advocacia', 'Academia', 'Pet shop', 'Oficina mecânica', 'Imobiliária', 'Salão de beleza']
const names = ['Aurora', 'Horizonte', 'Vitória', 'Central', 'Prime', 'Bela Vista', 'Nova Era', 'Ponto Certo']
const places: [string, string][] = [['São José dos Campos', 'SP'], ['Campinas', 'SP'], ['Curitiba', 'PR'], ['Belo Horizonte', 'MG'], ['Rio de Janeiro', 'RJ'], ['Porto Alegre', 'RS'], ['Salvador', 'BA'], ['Goiânia', 'GO']]
const stat: DealStatus[] = ['new', 'qualified', 'contacted', 'negotiation', 'won', 'discarded']
const problems = ['Sem certificado HTTPS válido', 'Imagens sem otimização', 'Sem meta description', 'Layout não responsivo', 'Tempo de carregamento alto']

function make(i: number): Company {
  const [city, state] = places[(i * 3) % places.length]
  const hasSite = i % 3 !== 0
  const analyzed = hasSite && i % 2 === 0
  const performance = analyzed ? 40 + ((i * 13) % 55) : undefined
  const seo = analyzed ? 35 + ((i * 17) % 60) : undefined
  const siteStatus: SiteStatus = !hasSite ? 'none' : i % 7 === 0 ? 'offline' : performance !== undefined && performance < 60 ? 'slow' : 'ok'
  const score = !hasSite ? 90 - (i % 10) : siteStatus === 'offline' ? 80 : performance !== undefined ? 100 - performance : 50
  const level: OpportunityLevel = score >= 75 ? 'high' : score >= 50 ? 'medium' : 'low'
  const crmStatus = stat[i % 6]
  const date = '2026-11-' + String(10 + (i % 18)).padStart(2, '0')
  return {
    id: String(i + 1), name: `${segs[i % 8]} ${names[(i * 5) % 8]}`, segment: segs[i % 8], city, state,
    cnpj: `00.000.${String(100 + i).padStart(3, '0')}/0001-00`, cnae: '0000-0/00',
    phone: `(12) 3000-${String(1000 + i)}`, email: hasSite ? `contato@exemplo${i}.com.br` : undefined,
    website: hasSite ? `https://www.exemplo${i}.com.br` : null, siteStatus, analyzed,
    lastAuditAt: analyzed ? date : undefined, performance, seo,
    issues: analyzed ? [problems[i % 5], problems[(i + 2) % 5]] : [],
    opportunityScore: score, opportunityLevel: level,
    justifications: [!hasSite ? 'Empresa sem site próprio' : siteStatus === 'offline' ? 'Site fora do ar' : 'Desempenho abaixo do ideal'],
    suggestions: [!hasSite ? 'Criar site institucional' : 'Reformular o site com foco em performance e SEO'],
    crmStatus, estimatedValue: i % 6 > 1 ? 1500 + (i % 5) * 1000 : undefined,
    nextActivity: crmStatus === 'contacted' || crmStatus === 'negotiation' ? '2026-12-10' : undefined,
    notes: '', contacts: i % 6 > 1 ? [{ id: `c${i}`, channel: 'phone', date, summary: 'Primeiro contato (demo)' }] : [],
  }
}
let companies: Company[] = Array.from({ length: 40 }, (_, i) => make(i))
const mkAudit = (c: Company, n: number, date: string, d: number): Audit => ({
  id: `a${c.id}-${n}`, companyId: c.id, companyName: c.name, url: c.website ?? '', date, status: 'completed',
  performance: Math.min(100, (c.performance ?? 50) + d), accessibility: 60 + ((Number(c.id) * 7) % 35),
  bestPractices: 55 + ((Number(c.id) * 11) % 40), seo: Math.min(100, (c.seo ?? 50) + d), issues: c.issues,
  recommendations: ['Otimizar imagens e ativar cache', 'Adicionar meta tags e dados estruturados'],
})
let audits: Audit[] = companies.filter((c) => c.analyzed).flatMap((c) => [mkAudit(c, 1, '2026-09-15', -8), mkAudit(c, 2, c.lastAuditAt!, 0)])
let history: SearchRecord[] = [{ id: 'h1', date: '2026-11-20', query: { segment: 'Restaurante', state: 'SP', limit: 50 }, status: 'completed', found: 38, imported: 38 }]
const wait = <T,>(v: T) => new Promise<T>((r) => setTimeout(() => r(v), 350))
const eq = (a: string, b?: string) => !b || a.toLowerCase().includes(b.toLowerCase())

export const demo = {
  companies: (f: CompanyFilters): Promise<Paginated<Company>> => {
    const list = companies.filter((c) => eq(c.name, f.name) && (!f.state || c.state === f.state) && eq(c.city, f.city) && eq(c.segment, f.segment)
      && (!f.hasSite || (f.hasSite === 'yes') === !!c.website) && (!f.analyzed || (f.analyzed === 'yes') === c.analyzed) && (!f.level || c.opportunityLevel === f.level))
    return wait({ items: list.slice((f.page - 1) * f.pageSize, f.page * f.pageSize), total: list.length, page: f.page, pageSize: f.pageSize })
  },
  company: (id: string) => { const c = companies.find((x) => x.id === id); return c ? wait(c) : Promise.reject(new Error('Empresa não encontrada.')) },
  patch: (id: string, p: Partial<Company>) => { companies = companies.map((c) => (c.id === id ? { ...c, ...p } : c)); return wait(companies.find((c) => c.id === id)!) },
  remove: (id: string) => { companies = companies.filter((c) => c.id !== id); return wait(undefined) },
  addContact: (i: ContactInput) => {
    companies = companies.map((c) => c.id === i.companyId ? { ...c, nextActivity: i.nextActivity || c.nextActivity, contacts: [{ id: `n${Date.now()}`, channel: i.channel, date: new Date().toISOString(), summary: i.summary }, ...c.contacts] } : c)
    return wait(undefined)
  },
  companyAudits: (id: string) => wait(audits.filter((a) => a.companyId === id).sort((a, b) => b.date.localeCompare(a.date))),
  runAudit: (id: string) => {
    const c = companies.find((x) => x.id === id)!
    const a = mkAudit({ ...c, performance: c.performance ?? 62, seo: c.seo ?? 58 }, audits.length + 1, new Date().toISOString().slice(0, 10), 3)
    audits = [...audits, a]
    companies = companies.map((x) => (x.id === id ? { ...x, analyzed: true, lastAuditAt: a.date, performance: a.performance, seo: a.seo } : x))
    return wait(a)
  },
  audits: (f: AuditFilters) => wait(audits.filter((a) => eq(a.companyName, f.company) && (!f.status || a.status === f.status)
    && (!f.perf || (f.perf === 'low' ? a.performance < 50 : f.perf === 'mid' ? a.performance >= 50 && a.performance < 90 : a.performance >= 90))
    && (!f.from || a.date >= f.from) && (!f.to || a.date <= f.to)).sort((a, b) => b.date.localeCompare(a.date))),
  search: (q: ProspectingQuery): Promise<ProspectingResult> => {
    const found: FoundCompany[] = companies.filter((c) => eq(c.segment, q.segment) && c.state === q.state && eq(c.city, q.city)).slice(0, q.limit)
      .map((c) => ({ name: c.name + ' (resultado demo)', segment: c.segment, city: c.city, state: c.state, website: c.website, cnpj: c.cnpj }))
    const id = `h${Date.now()}`
    history = [{ id, date: new Date().toISOString(), query: q, status: found.length ? 'completed' : 'empty', found: found.length, imported: 0 }, ...history]
    return wait({ searchId: id, found: found.length, companies: found })
  },
  import: (searchId: string, n: number) => { history = history.map((h) => (h.id === searchId ? { ...h, imported: n } : h)); return wait({ imported: n }) },
  history: () => wait(history),
  dashboard: (): Promise<DashboardData> => {
    const n = (s: DealStatus) => companies.filter((c) => c.crmStatus === s).length
    const count = (k: 'segment' | 'state') => Object.entries(companies.reduce<Record<string, number>>((a, c) => ({ ...a, [c[k]]: (a[c[k]] ?? 0) + 1 }), {})).map(([name, value]) => ({ name, value }))
    const act: Activity[] = [{ id: '1', text: 'Auditoria concluída (demo)', date: '2026-12-02' }, { id: '2', text: 'Contato registrado (demo)', date: '2026-12-01' }, { id: '3', text: 'Importação de 38 empresas (demo)', date: '2026-11-20' }]
    return wait({
      metrics: { total: companies.length, noSite: companies.filter((c) => !c.website).length, analyzed: companies.filter((c) => c.analyzed).length, highPriority: companies.filter((c) => c.opportunityLevel === 'high').length, contacted: n('contacted') + n('negotiation') + n('won'), negotiating: n('negotiation'), won: n('won') },
      foundByPeriod: ['Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'].map((label, i) => ({ label, value: [12, 18, 9, 22, 38, 6][i] })),
      bySegment: count('segment'), byState: count('state'),
      dealsEvolution: ['Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'].map((label, i) => ({ label, negotiation: [1, 2, 2, 4, 5, n('negotiation')][i], won: [0, 0, 1, 1, 2, n('won')][i] })),
      conversion: [{ stage: 'Novo', value: companies.length }, { stage: 'Qualificado', value: companies.length - n('new') }, { stage: 'Contatado', value: n('contacted') + n('negotiation') + n('won') }, { stage: 'Negociação', value: n('negotiation') + n('won') }, { stage: 'Conquistado', value: n('won') }],
      activities: act,
    })
  },
}
