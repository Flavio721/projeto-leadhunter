import { api } from './api'
import { API_ROUTES } from '../config/apiRoutes'
import { demo, isDemo } from '../utils/demo'
import type { Company, CompanyFilters, FoundCompany, Paginated } from '../types/domain'

interface ApiCompany {
  id: string
  name: string
  website?: string | null
  industry?: string | null
}

function toCompany(value: ApiCompany): Company {
  return {
    id: value.id,
    name: value.name,
    segment: value.industry || 'Sem segmento',
    city: '—',
    state: '—',
    website: value.website ?? null,
    siteStatus: value.website ? 'ok' : 'none',
    analyzed: false,
    issues: [],
    opportunityScore: 0,
    opportunityLevel: 'low',
    justifications: [],
    suggestions: [],
    crmStatus: 'new',
    contacts: [],
  }
}

function paginate(items: Company[], filters: CompanyFilters): Paginated<Company> {
  const filtered = items.filter((company) =>
    (!filters.name || company.name.toLowerCase().includes(filters.name.toLowerCase())) &&
    (!filters.segment || company.segment.toLowerCase().includes(filters.segment.toLowerCase())) &&
    (!filters.city || company.city.toLowerCase().includes(filters.city.toLowerCase())) &&
    (!filters.state || company.state === filters.state) &&
    (!filters.hasSite || (filters.hasSite === 'yes') === Boolean(company.website)) &&
    (!filters.analyzed || (filters.analyzed === 'yes') === company.analyzed) &&
    (!filters.level || company.opportunityLevel === filters.level),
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
  async import(searchId: string, companies: FoundCompany[]): Promise<{ imported: number }> {
    if (isDemo) return demo.import(searchId, companies.length)
    return (await api.post<{ imported: number }>(API_ROUTES.companies.import, { searchId, companies })).data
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
}
