/**
 * ═══════════════════════════════════════════════════════════════════════
 *  ARQUIVO ÚNICO DE CONFIGURAÇÃO DA API  —  ALTERE AS ROTAS SOMENTE AQUI
 * ═══════════════════════════════════════════════════════════════════════
 *  O frontend NÃO acessa o banco de dados diretamente. O caminho é:
 *     Frontend (este projeto)  →  sua API (Express)  →  Prisma  →  PostgreSQL
 *  Cada rota abaixo é um endpoint da SUA API. Ajuste os caminhos conforme o backend.
 *
 *  URL base: defina VITE_API_BASE_URL no arquivo .env (ex.: https://api.seudominio.com.br)
 * ═══════════════════════════════════════════════════════════════════════
 */
export const API_BASE_URL: string = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:3333'

export const API_ROUTES = {
  auth: {
    login: '/api/auth/login', //       POST  body: { email, password }            → { token, user: { name, email } }
    register: '/api/auth/register', // POST  body: { name, email, password }      → user (201; sem token)
  },
  dashboard: '/api/dashboard/summary', // GET                                    → { companies, audits, opportunities }
  prospecting: {
    search: '/api/prospecting/search', //    POST  backend ainda não implementa
    history: '/api/prospecting/searches', // GET backend ainda não implementa
  },
  companies: {
    list: '/api/companies', // GET
    create: '/api/companies', // POST
    detail: (id: string) => `/api/companies/${id}`, // GET backend ainda não implementa
    import: '/api/companies/import', // POST backend ainda não implementa
    update: (id: string) => `/api/companies/${id}`, // PATCH backend ainda não implementa
    remove: (id: string) => `/api/companies/${id}`, // DELETE backend ainda não implementa
  },
  audits: {
    listAll: '/api/audits', // GET e POST { companyId, url }
  },
  crm: {
    list: '/api/crm', // GET
    deal: (id: string) => `/api/crm/deals/${id}`, // PATCH backend ainda não implementa
    contacts: '/api/crm/contacts', // POST backend ainda não implementa
  },
} as const

/** Comportamento do cadastro. */
export const AUTH_CONFIG = {
  /** true: se a API devolver { token, user } no cadastro, o usuário já entra logado. false: vai para o login. */
  autoLoginAfterRegister: true,
  /** Rotas públicas: um 401 nelas NÃO derruba a sessão (credenciais erradas ≠ sessão expirada). */
  publicPaths: [API_ROUTES.auth.login, API_ROUTES.auth.register] as string[],
}
