export interface AuthUser { name: string; email: string }
export interface LoginRequest { email: string; password: string }
// Contrato assumido para POST /auth/login (confirmar com o backend)
export interface LoginResponse { token: string; user: AuthUser }
