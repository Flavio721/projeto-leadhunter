import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { AlertCircle, Eye, EyeOff, Loader2 } from 'lucide-react'
import { loginSchema, type LoginFormValues } from '../../schemas/auth'
import { useAuth } from '../../contexts/AuthContext'
import { getErrorMessage } from '../../services/api'
import { BrandIcon } from '../../components/layout/navigation'

export default function LoginPage() {
  const { login, isAuthenticated } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [showPassword, setShowPassword] = useState(false)
  const [serverError, setServerError] = useState<string | null>(null)
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
  })

  const from = (location.state as { from?: { pathname: string } } | null)?.from?.pathname ?? '/dashboard'
  const registered = (location.state as { registered?: boolean } | null)?.registered
  if (isAuthenticated) return <Navigate to={from} replace />

  const onSubmit = async (values: LoginFormValues) => {
    setServerError(null)
    try {
      await login(values)
      navigate(from, { replace: true })
    } catch (e) {
      setServerError(getErrorMessage(e))
    }
  }

  const inputCls = 'w-full rounded-lg border bg-surface px-3 py-2.5 text-sm placeholder:text-muted'

  return (
    <main className="grid min-h-full place-items-center px-4">
      <div className="w-full max-w-sm rounded-2xl border border-line bg-sidebar p-8 shadow-2xl">
        <div className="mb-8 flex flex-col items-center gap-3">
          <span className="grid h-12 w-12 place-items-center rounded-xl bg-primary"><BrandIcon size={26} /></span>
          <h1 className="text-2xl font-semibold tracking-tight">LeadHunter</h1>
          <p className="text-sm text-muted">Acesse sua conta administrativa</p>
        </div>

        {registered && <p role="status" className="mb-4 rounded-lg border border-success/40 bg-success/10 p-3 text-sm text-success">Cadastro realizado! Entre com suas credenciais.</p>}
        <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
          <div>
            <label htmlFor="email" className="mb-1.5 block text-sm font-medium">E-mail</label>
            <input id="email" type="email" autoComplete="username" placeholder="voce@exemplo.com"
              aria-invalid={!!errors.email} className={`${inputCls} ${errors.email ? 'border-danger' : 'border-line'}`} {...register('email')} />
            {errors.email && <p className="mt-1 text-xs text-danger">{errors.email.message}</p>}
          </div>

          <div>
            <label htmlFor="password" className="mb-1.5 block text-sm font-medium">Senha</label>
            <div className="relative">
              <input id="password" type={showPassword ? 'text' : 'password'} autoComplete="current-password"
                aria-invalid={!!errors.password} className={`${inputCls} pr-10 ${errors.password ? 'border-danger' : 'border-line'}`} {...register('password')} />
              <button type="button" onClick={() => setShowPassword((s) => !s)}
                className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1 text-muted hover:text-ink"
                aria-label={showPassword ? 'Ocultar senha' : 'Mostrar senha'}>
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
            {errors.password && <p className="mt-1 text-xs text-danger">{errors.password.message}</p>}
          </div>

          {serverError && (
            <div role="alert" className="flex items-start gap-2 rounded-lg border border-danger/40 bg-danger/10 p-3 text-sm text-danger">
              <AlertCircle size={16} className="mt-0.5 shrink-0" /> {serverError}
            </div>
          )}

          <button type="submit" disabled={isSubmitting}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-primary py-2.5 text-sm font-semibold transition-colors hover:bg-primary-hover disabled:opacity-60">
            {isSubmitting && <Loader2 size={16} className="animate-spin" />} Entrar
          </button>
        </form>
        <p className="mt-6 text-center text-sm text-muted">Ainda não tem conta? <Link to="/register" className="text-primary hover:underline">Cadastre-se</Link></p>
      </div>
    </main>
  )
}
