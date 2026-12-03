import { api } from './api'
import { API_ROUTES } from '../config/apiRoutes'
import { demo, isDemo } from '../utils/demo'
import type { Audit, AuditFilters } from '../types/domain'

export const auditService = {
  async run(companyId: string, url: string): Promise<Audit> {
    if (isDemo) return demo.runAudit(companyId)
    return (await api.post<Audit>(API_ROUTES.audits.listAll, { companyId, url })).data
  },
  async listByCompany(companyId: string): Promise<Audit[]> {
    if (isDemo) return demo.companyAudits(companyId)
    return (await api.get<Audit[]>(API_ROUTES.audits.listAll, { params: { companyId } })).data
  },
  // ⚠ Rota fora do contrato inicial — ajuste em config/apiRoutes.ts
  async listAll(filters: AuditFilters): Promise<Audit[]> {
    if (isDemo) return demo.audits(filters)
    return (await api.get<Audit[]>(API_ROUTES.audits.listAll, { params: filters })).data
  },
}
