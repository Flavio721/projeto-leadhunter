export interface AuthUser { name: string; email: string }
export interface LoginRequest { email: string; password: string }
// Contrato assumido para POST /auth/login (confirmar com o backend)
export interface LoginResponse { token: string; user: AuthUser }
export interface RegisterRequest { name: string; email: string; password: string }
// Resposta do cadastro: com token + user o usuário entra logado; sem eles, é redirecionado ao login.
export type RegisterResponse = Partial<LoginResponse>
