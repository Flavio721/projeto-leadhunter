import { api } from './api'
import { API_ROUTES } from '../config/apiRoutes'
import { demo, isDemo } from '../utils/demo'
import type { Company, CompanyFilters, CompanyFolder, Paginated, PdfImportResult } from '../types/domain'

interface ApiCompany {
  id: string
  name: string
  website?: string | null
  industry?: string | null
  phone?: string | null
  email?: string | null
  city?: string | null
  state?: string | null
  address?: string | null
  hasWebsite?: boolean | null
  notes?: string | null
  performance?: number | null
  seo?: number | null
  accessibility?: number | null
  bestPractices?: number | null
  folderId?: string | null
  opportunities?: { status: string }[]
}
const knownStatuses = ['new', 'first_contact', 'responded', 'meeting', 'proposal', 'negotiation', 'won', 'discarded']

function toCompany(value: ApiCompany): Company {
  return {
    id: value.id,
    name: value.name,
    segment: value.industry || 'Sem segmento',
    city: value.city || '—',
    state: value.state || '—',
    address: value.address ?? undefined,
    phone: value.phone ?? undefined,
    email: value.email ?? undefined,
    website: value.website ?? null,
    hasWebsite: value.hasWebsite ?? (value.website ? true : undefined),
    siteStatus: value.website || value.hasWebsite === true ? 'ok' : value.hasWebsite === false ? 'none' : 'unknown',
    analyzed: value.performance != null,
    performance: value.performance ?? undefined,
    seo: value.seo ?? undefined,
    accessibility: value.accessibility ?? undefined,
    bestPractices: value.bestPractices ?? undefined,
    folderId: value.folderId ?? null,
    notes: value.notes ?? undefined,
    issues: [],
    opportunityScore: 0,
    opportunityLevel: 'low',
    justifications: [],
    suggestions: [],
    crmStatus: knownStatuses.includes(value.opportunities?.[0]?.status ?? '') ? value.opportunities![0].status as Company['crmStatus'] : (value.opportunities?.[0]?.status === 'contacted' ? 'first_contact' : value.opportunities?.[0]?.status === 'qualified' ? 'responded' : 'new'),
    contacts: [],
  }
}

function paginate(items: Company[], filters: CompanyFilters): Paginated<Company> {
  const filtered = items.filter((company) =>
    (!filters.name || company.name.toLowerCase().includes(filters.name.toLowerCase())) &&
    (!filters.segment || company.segment.toLowerCase().includes(filters.segment.toLowerCase())) &&
    (!filters.city || company.city.toLowerCase().includes(filters.city.toLowerCase())) &&
    (!filters.state || company.state === filters.state) &&
    (!filters.hasSite || company.hasWebsite === (filters.hasSite === 'yes')) &&
    (!filters.analyzed || (filters.analyzed === 'yes') === company.analyzed) &&
    (!filters.level || company.opportunityLevel === filters.level) &&
    (!filters.folderId || (filters.folderId === '__unassigned__' ? !company.folderId : company.folderId === filters.folderId)),
  )
  const page = Math.max(1, filters.page)
  const pageSize = Math.max(1, filters.pageSize)
  return { items: filtered.slice((page - 1) * pageSize, page * pageSize), total: filtered.length, page, pageSize }
}

export const companyService = {
  async list(filters: CompanyFilters): Promise<Paginated<Company>> {
    if (isDemo) return demo.companies(filters)
    const { data } = await api.get<ApiCompany[] | { items: ApiCompany[] }>(API_ROUTES.companies.list)
    const records = Array.isArray(data) ? data : data.items
    return paginate(records.map(toCompany), filters)
  },
  async get(id: string): Promise<Company> {
    if (isDemo) return demo.company(id)
    const { data } = await api.get<ApiCompany>(API_ROUTES.companies.detail(id))
    return toCompany(data)
  },
  async importPdf(file: File, folderId?: string): Promise<PdfImportResult> {
    if (isDemo) throw new Error('A importação de PDF exige o modo real. Configure VITE_USE_DEMO=false no frontend.');
    const body = new FormData()
    body.append('file', file)
    if (folderId) body.append('folderId', folderId)
    return (await api.post<PdfImportResult>(API_ROUTES.companies.importPdf, body)).data
  },
  // ⚠ Rota fora do contrato inicial — ajuste em config/apiRoutes.ts
  async update(id: string, data: Partial<Pick<Company, 'phone' | 'email' | 'website' | 'notes'>>): Promise<Company> {
    if (isDemo) return demo.patch(id, data)
    return (await api.patch<Company>(API_ROUTES.companies.update(id), data)).data
  },
  // ⚠ Rota fora do contrato inicial — ajuste em config/apiRoutes.ts
  async remove(id: string): Promise<void> {
    if (isDemo) return demo.remove(id)
    await api.delete(API_ROUTES.companies.remove(id))
  },
  async folders(): Promise<CompanyFolder[]> {
    if (isDemo) return demo.folders()
    const { data } = await api.get<(CompanyFolder & { _count?: { companies: number } })[]>(API_ROUTES.folders.list)
    return data.map(({ _count, ...folder }) => ({ ...folder, companyCount: _count?.companies ?? 0 }))
  },
  async saveFolder(input: { id?: string; name: string; description?: string }): Promise<CompanyFolder> {
    if (isDemo) return demo.saveFolder(input)
    const { data } = input.id
      ? await api.patch<CompanyFolder>(API_ROUTES.folders.detail(input.id), { name: input.name, description: input.description })
      : await api.post<CompanyFolder>(API_ROUTES.folders.create, { name: input.name, description: input.description })
    return data
  },
  async deleteFolder(id: string): Promise<void> { if (isDemo) return demo.deleteFolder(id); await api.delete(API_ROUTES.folders.detail(id)) },
  async assignFolder(companyId: string, folderId: string | null): Promise<void> {
    if (isDemo) { await demo.patch(companyId, { folderId }); return }
    await api.patch(API_ROUTES.companies.folder(companyId), { folderId })
  },
}
