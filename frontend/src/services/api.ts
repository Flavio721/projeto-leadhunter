import axios, { AxiosError } from 'axios'
import { API_BASE_URL, AUTH_CONFIG } from '../config/apiRoutes'

const TOKEN_KEY = 'leadhunter:token'
export const tokenStorage = {
  get: () => sessionStorage.getItem(TOKEN_KEY),
  set: (t: string) => sessionStorage.setItem(TOKEN_KEY, t),
  clear: () => sessionStorage.removeItem(TOKEN_KEY),
}

export const SESSION_EXPIRED_EVENT = 'leadhunter:session-expired'

export const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 20_000,
})

api.interceptors.request.use((config) => {
  const token = tokenStorage.get()
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

api.interceptors.response.use(
  (r) => r,
  (error: AxiosError<{ message?: string }>) => {
    if (error.response?.status === 401 && !AUTH_CONFIG.publicPaths.some((p) => error.config?.url?.includes(p))) {
      tokenStorage.clear()
      window.dispatchEvent(new Event(SESSION_EXPIRED_EVENT))
    }
    return Promise.reject(error)
  },
)

export function getErrorMessage(error: unknown): string {
  if (axios.isAxiosError<{ message?: string }>(error)) {
    if (!error.response) return 'Não foi possível conectar ao servidor.'
    return error.response.data?.message ?? `Erro ${error.response.status}. Tente novamente.`
  }
  return error instanceof Error ? error.message : 'Ocorreu um erro inesperado.'
}
