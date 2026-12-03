import { api } from './api'
import { API_ROUTES } from '../config/apiRoutes'
import { demo, isDemo } from '../utils/demo'
import type { ContactInput, DealStatus } from '../types/domain'

// Premissa: o id do deal é o id da empresa; o Kanban é montado a partir de GET companies.list.
export const crmService = {
  async moveDeal(id: string, status: DealStatus, extra?: { estimatedValue?: number }): Promise<void> {
    if (isDemo) { await demo.patch(id, { crmStatus: status, ...extra }); return }
    await api.patch(API_ROUTES.crm.deal(id), { status, ...extra })
  },
  async addContact(input: ContactInput): Promise<void> {
    if (isDemo) return demo.addContact(input)
    await api.post(API_ROUTES.crm.contacts, input)
  },
}
