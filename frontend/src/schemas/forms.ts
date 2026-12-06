import { z } from 'zod'
export const contactSchema = z.object({
  channel: z.enum(['phone', 'email', 'whatsapp', 'meeting', 'other']),
  summary: z.string().min(3, 'Descreva a interação'),
  nextActivity: z.string().optional(),
})
export type ContactFormValues = z.infer<typeof contactSchema>

export const prospectingSchema = z.object({
  segment: z.string().min(2, 'Informe o segmento'),
  state: z.string().length(2, 'Selecione o estado'),
  city: z.string().optional(),
  cnae: z.string().optional(),
  limit: z.number({ invalid_type_error: 'Informe um número' }).int().min(1, 'Mínimo 1').max(200, 'Máximo 200'),
})
export type ProspectingFormValues = z.infer<typeof prospectingSchema>

export const editCompanySchema = z.object({
  phone: z.string().optional(),
  email: z.string().email('E-mail inválido').or(z.literal('')).optional(),
  website: z.string().url('URL inválida (inclua https://)').or(z.literal('')).optional(),
  notes: z.string().optional(),
})
export type EditCompanyValues = z.infer<typeof editCompanySchema>
