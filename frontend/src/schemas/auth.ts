import { z } from 'zod'
export const loginSchema = z.object({
  email: z.string().min(1, 'Informe o e-mail').email('E-mail inválido'),
  password: z.string().min(6, 'A senha deve ter ao menos 6 caracteres'),
})
export type LoginFormValues = z.infer<typeof loginSchema>

export const registerSchema = z.object({
  name: z.string().min(2, 'Informe seu nome'),
  email: z.string().min(1, 'Informe o e-mail').email('E-mail inválido'),
  password: z.string().min(8, 'Mínimo de 8 caracteres').regex(/[A-Za-z]/, 'Inclua letras').regex(/\d/, 'Inclua números'),
  confirmPassword: z.string().min(1, 'Confirme a senha'),
  acceptTerms: z.literal(true, { errorMap: () => ({ message: 'É necessário aceitar os termos' }) }),
}).refine((d) => d.password === d.confirmPassword, { path: ['confirmPassword'], message: 'As senhas não coincidem' })
export type RegisterFormValues = z.infer<typeof registerSchema>
