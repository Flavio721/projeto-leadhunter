import { api } from './api'
import { API_ROUTES } from '../config/apiRoutes'
import { demo, isDemo } from '../utils/demo'
import type { DashboardData } from '../types/domain'

export const dashboardService = {
  async get(): Promise<DashboardData> {
    if (isDemo) return demo.dashboard()
    return (await api.get<DashboardData>(API_ROUTES.dashboard)).data
  },
}
