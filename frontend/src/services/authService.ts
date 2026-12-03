import { api } from './api'
import { API_ROUTES } from '../config/apiRoutes'
import { isDemo } from '../utils/demo'
import type { LoginRequest, LoginResponse, RegisterRequest, RegisterResponse } from '../types/auth'

export const authService = {
  async login(data: LoginRequest): Promise<LoginResponse> {
    if (isDemo) return { token: 'demo-token', user: { name: 'Admin (demo)', email: data.email } }
    return (await api.post<LoginResponse>(API_ROUTES.auth.login, data)).data
  },
  async register(data: RegisterRequest): Promise<RegisterResponse> {
    if (isDemo) return { token: 'demo-token', user: { name: data.name, email: data.email } }
    return (await api.post<RegisterResponse>(API_ROUTES.auth.register, data)).data ?? {}
  },
}
