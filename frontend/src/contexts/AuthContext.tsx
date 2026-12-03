import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { authService } from '../services/authService'
import { SESSION_EXPIRED_EVENT, tokenStorage } from '../services/api'
import { AUTH_CONFIG } from '../config/apiRoutes'
import type { AuthUser, LoginRequest, RegisterRequest } from '../types/auth'

interface AuthContextValue {
  user: AuthUser | null
  isAuthenticated: boolean
  login: (data: LoginRequest) => Promise<void>
  /** Retorna true se o usuário já ficou logado após o cadastro. */
  register: (data: RegisterRequest) => Promise<boolean>
  logout: () => void
}

const USER_KEY = 'leadhunter:user'
const AuthContext = createContext<AuthContextValue | null>(null)

function readUser(): AuthUser | null {
  try {
    const raw = sessionStorage.getItem(USER_KEY)
    return raw && tokenStorage.get() ? (JSON.parse(raw) as AuthUser) : null
  } catch {
    return null
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(readUser)

  const logout = useCallback(() => {
    tokenStorage.clear()
    sessionStorage.removeItem(USER_KEY)
    setUser(null)
  }, [])

  const login = useCallback(async (data: LoginRequest) => {
    const res = await authService.login(data)
    tokenStorage.set(res.token)
    sessionStorage.setItem(USER_KEY, JSON.stringify(res.user))
    setUser(res.user)
  }, [])

  const register = useCallback(async (data: RegisterRequest) => {
    const res = await authService.register(data)
    if (AUTH_CONFIG.autoLoginAfterRegister && res.token && res.user) {
      tokenStorage.set(res.token)
      sessionStorage.setItem(USER_KEY, JSON.stringify(res.user))
      setUser(res.user)
      return true
    }
    return false
  }, [])

  useEffect(() => {
    window.addEventListener(SESSION_EXPIRED_EVENT, logout)
    return () => window.removeEventListener(SESSION_EXPIRED_EVENT, logout)
  }, [logout])

  const value = useMemo(() => ({ user, isAuthenticated: !!user, login, register, logout }), [user, login, register, logout])
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth deve ser usado dentro de AuthProvider')
  return ctx
}
