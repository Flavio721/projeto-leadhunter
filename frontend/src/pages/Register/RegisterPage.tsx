import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { AlertCircle, Eye, EyeOff, Loader2 } from 'lucide-react'
import { registerSchema, type RegisterFormValues } from '../../schemas/auth'
import { useAuth } from '../../contexts/AuthContext'
import { getErrorMessage } from '../../services/api'
import { BrandIcon } from '../../components/layout/navigation'
import { FormField } from '../../components/ui/FormField'

export default function RegisterPage() {
  const { register: signUp, isAuthenticated } = useAuth()
  const navigate = useNavigate()
  const [show, setShow] = useState(false)
  const [serverError, setServerError] = useState<string | null>(null)
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<RegisterFormValues>({ resolver: zodResolver(registerSchema) })
  if (isAuthenticated) return <Navigate to="/dashboard" replace />

  const onSubmit = async (v: RegisterFormValues) => {
    setServerError(null)
    try {
      const loggedIn = await signUp({ name: v.name, email: v.email, password: v.password })
      if (loggedIn) navigate('/dashboard', { replace: true })
      else navigate('/login', { replace: true, state: { registered: true } })
    } catch (e) {
      setServerError(getErrorMessage(e))
    }
  }
  const cls = (bad: boolean) => `w-full rounded-lg border bg-surface px-3 py-2.5 text-sm placeholder:text-muted ${bad ? 'border-danger' : 'border-line'}`

  return (
    <main className="grid min-h-full place-items-center px-4 py-8">
      <div className="w-full max-w-sm rounded-2xl border border-line bg-sidebar p-8 shadow-2xl">
        <div className="mb-6 flex flex-col items-center gap-3">
          <span className="grid h-12 w-12 place-items-center rounded-xl bg-primary"><BrandIcon size={26} /></span>
          <h1 className="text-2xl font-semibold tracking-tight">Criar conta</h1>
          <p className="text-sm text-muted">Comece a prospectar com o LeadHunter</p>
        </div>
        <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
          <FormField label="Nome" htmlFor="name" error={errors.name?.message}><input id="name" autoComplete="name" className={cls(!!errors.name)} {...register('name')} /></FormField>
          <FormField label="E-mail" htmlFor="email" error={errors.email?.message}><input id="email" type="email" autoComplete="email" className={cls(!!errors.email)} {...register('email')} /></FormField>
          <FormField label="Senha" htmlFor="password" error={errors.password?.message}>
            <div className="relative">
              <input id="password" type={show ? 'text' : 'password'} autoComplete="new-password" className={`${cls(!!errors.password)} pr-10`} {...register('password')} />
              <button type="button" onClick={() => setShow((s) => !s)} className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1 text-muted hover:text-ink" aria-label={show ? 'Ocultar senha' : 'Mostrar senha'}>{show ? <EyeOff size={16} /> : <Eye size={16} />}</button>
            </div>
            <p className="mt-1 text-xs text-muted">Mínimo de 8 caracteres, com letras e números.</p>
          </FormField>
          <FormField label="Confirmar senha" htmlFor="confirmPassword" error={errors.confirmPassword?.message}><input id="confirmPassword" type={show ? 'text' : 'password'} autoComplete="new-password" className={cls(!!errors.confirmPassword)} {...register('confirmPassword')} /></FormField>
          <div>
            <label className="flex items-start gap-2 text-sm text-muted"><input type="checkbox" className="mt-1" {...register('acceptTerms')} />Li e aceito os termos de uso e a política de privacidade.</label>
            {errors.acceptTerms && <p className="mt-1 text-xs text-danger">{errors.acceptTerms.message}</p>}
          </div>
          {serverError && <div role="alert" className="flex items-start gap-2 rounded-lg border border-danger/40 bg-danger/10 p-3 text-sm text-danger"><AlertCircle size={16} className="mt-0.5 shrink-0" />{serverError}</div>}
          <button type="submit" disabled={isSubmitting} className="flex w-full items-center justify-center gap-2 rounded-lg bg-primary py-2.5 text-sm font-semibold hover:bg-primary-hover disabled:opacity-60">
            {isSubmitting && <Loader2 size={16} className="animate-spin" />}Criar conta
          </button>
        </form>
        <p className="mt-6 text-center text-sm text-muted">Já tem conta? <Link to="/login" className="text-primary hover:underline">Entrar</Link></p>
      </div>
    </main>
  )
}
