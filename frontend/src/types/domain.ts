export type DealStatus = 'new' | 'qualified' | 'contacted' | 'negotiation' | 'won' | 'discarded'
export type SiteStatus = 'ok' | 'slow' | 'offline' | 'none'
export type OpportunityLevel = 'high' | 'medium' | 'low'
export type Channel = 'phone' | 'email' | 'whatsapp' | 'meeting' | 'other'
export type AuditStatus = 'completed' | 'running' | 'failed'

export interface Contact { id: string; channel: Channel; date: string; summary: string }
export interface Company {
  id: string; name: string; cnpj?: string; segment: string; cnae?: string; city: string; state: string
  phone?: string; email?: string; website: string | null; siteStatus: SiteStatus
  analyzed: boolean; lastAuditAt?: string; performance?: number; seo?: number; issues: string[]
  opportunityScore: number; opportunityLevel: OpportunityLevel; justifications: string[]; suggestions: string[]
  crmStatus: DealStatus; estimatedValue?: number; notes?: string; nextActivity?: string; contacts: Contact[]
}
export interface Paginated<T> { items: T[]; total: number; page: number; pageSize: number }
export interface CompanyFilters {
  name?: string; state?: string; city?: string; segment?: string
  hasSite?: 'yes' | 'no' | ''; analyzed?: 'yes' | 'no' | ''; level?: OpportunityLevel | ''
  page: number; pageSize: number
}
export interface Audit {
  id: string; companyId: string; companyName: string; url: string; date: string
  performance: number; accessibility: number; bestPractices: number; seo: number
  status: AuditStatus; issues: string[]; recommendations: string[]
}
export interface AuditFilters { company?: string; status?: AuditStatus | ''; perf?: 'low' | 'mid' | 'high' | ''; from?: string; to?: string }
export interface ProspectingQuery { segment: string; state: string; city?: string; cnae?: string; limit: number }
export interface FoundCompany { name: string; cnpj?: string; segment: string; city: string; state: string; website: string | null; phone?: string; mapsUrl?: string; placeId?: string }
export interface ProspectingResult { searchId: string; found: number; companies: FoundCompany[] }
export interface SearchRecord { id: string; date: string; query: ProspectingQuery; status: 'completed' | 'failed' | 'empty'; found: number; imported: number }
export interface Activity { id: string; text: string; date: string }
export interface DashboardData {
  metrics: { total: number; noSite: number; analyzed: number; highPriority: number; contacted: number; negotiating: number; won: number }
  foundByPeriod: { label: string; value: number }[]
  bySegment: { name: string; value: number }[]
  byState: { name: string; value: number }[]
  dealsEvolution: { label: string; negotiation: number; won: number }[]
  conversion: { stage: string; value: number }[]
  activities: Activity[]
}
export interface ContactInput { companyId: string; channel: Channel; summary: string; nextActivity?: string }
