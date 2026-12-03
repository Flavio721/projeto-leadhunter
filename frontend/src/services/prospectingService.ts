import { api } from './api'
import { API_ROUTES } from '../config/apiRoutes'
import { demo, isDemo } from '../utils/demo'
import type { ProspectingQuery, ProspectingResult, SearchRecord } from '../types/domain'

export const prospectingService = {
  async search(q: ProspectingQuery): Promise<ProspectingResult> {
    if (isDemo) return demo.search(q)
    return (await api.post<ProspectingResult>(API_ROUTES.prospecting.search, q)).data
  },
  // ⚠ Rota fora do contrato inicial — ajuste em config/apiRoutes.ts
  async history(): Promise<SearchRecord[]> {
    if (isDemo) return demo.history()
    return (await api.get<SearchRecord[]>(API_ROUTES.prospecting.history)).data
  },
}
