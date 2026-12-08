import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { companyService } from '../services/companyService'
import { dashboardService } from '../services/dashboardService'
import { auditService } from '../services/auditService'
import { crmService } from '../services/crmService'
import type { AuditFilters, CompanyFilters, ContactInput, DealStatus } from '../types/domain'

export const useDashboard = () => useQuery({ queryKey: ['dashboard'], queryFn: dashboardService.get })
export const useCompanies = (f: CompanyFilters) => useQuery({ queryKey: ['companies', f], queryFn: () => companyService.list(f), placeholderData: keepPreviousData })
export const useFolders = () => useQuery({ queryKey: ['folders'], queryFn: companyService.folders })
export const useCompany = (id: string) => useQuery({ queryKey: ['company', id], queryFn: () => companyService.get(id) })
export const useCompanyAudits = (id: string) => useQuery({ queryKey: ['audits', 'company', id], queryFn: () => auditService.listByCompany(id) })
export const useAllAudits = (f: AuditFilters) => useQuery({ queryKey: ['audits', 'all', f], queryFn: () => auditService.listAll(f), placeholderData: keepPreviousData })

function useInvalidate() {
  const qc = useQueryClient()
  return () => Promise.all(['companies', 'company', 'dashboard', 'audits'].map((k) => qc.invalidateQueries({ queryKey: [k] })))
}
export function useImportPdf() {
  const inv = useInvalidate()
  return useMutation({ mutationFn: (input: { file: File; folderId?: string }) => companyService.importPdf(input.file, input.folderId), onSuccess: inv })
}
export function useRunAudit() {
  const inv = useInvalidate()
  return useMutation({ mutationFn: (v: { id: string; url: string }) => auditService.run(v.id, v.url), onSuccess: inv })
}
export function useMoveDeal() {
  const inv = useInvalidate()
  return useMutation({ mutationFn: (v: { id: string; status: DealStatus; estimatedValue?: number }) => crmService.moveDeal(v.id, v.status, { estimatedValue: v.estimatedValue }), onSuccess: inv })
}
export function useAddContact() {
  const inv = useInvalidate()
  return useMutation({ mutationFn: (i: ContactInput) => crmService.addContact(i), onSuccess: inv })
}
export function useUpdateCompany(id: string) {
  const inv = useInvalidate()
  return useMutation({ mutationFn: (d: Parameters<typeof companyService.update>[1]) => companyService.update(id, d), onSuccess: inv })
}
export function useDeleteCompany() {
  const inv = useInvalidate()
  return useMutation({ mutationFn: (id: string) => companyService.remove(id), onSuccess: inv })
}
export function useSaveFolder() {
  const inv = useInvalidate(); const qc = useQueryClient()
  return useMutation({ mutationFn: companyService.saveFolder, onSuccess: async () => { await inv(); await qc.invalidateQueries({ queryKey: ['folders'] }) } })
}
export function useDeleteFolder() {
  const inv = useInvalidate(); const qc = useQueryClient()
  return useMutation({ mutationFn: companyService.deleteFolder, onSuccess: async () => { await inv(); await qc.invalidateQueries({ queryKey: ['folders'] }) } })
}
export function useAssignFolder() {
  const inv = useInvalidate(); const qc = useQueryClient()
  return useMutation({ mutationFn: (v: { companyId: string; folderId: string | null }) => companyService.assignFolder(v.companyId, v.folderId), onSuccess: async () => { await inv(); await qc.invalidateQueries({ queryKey: ['folders'] }) } })
}
