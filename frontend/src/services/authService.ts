import { api } from './api'
import type { LoginRequest, LoginResponse } from '../types/auth'

export const authService = {
  async login(data: LoginRequest): Promise<LoginResponse> {
    const res = await api.post<LoginResponse>('/auth/login', data)
    return res.data
  },
}
