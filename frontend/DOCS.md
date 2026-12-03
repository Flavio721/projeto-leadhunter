# LeadHunter Frontend

## Como o frontend se conecta ao banco de dados
O navegador nunca acessa o PostgreSQL. O fluxo é:
`Frontend → sua API (Express) → Prisma → PostgreSQL`
Toda a ligação com o backend está em **dois lugares**:
1. `.env` → `VITE_API_BASE_URL` (endereço da API).
2. **`src/config/apiRoutes.ts` → todas as rotas (altere os caminhos somente aqui).**
Os arquivos em `src/services/` apenas consomem `API_ROUTES`. Rotas marcadas com ⚠ estão fora do contrato inicial.

## Rodar
```
cp .env.example .env
npm install
npm run dev      # desenvolvimento
npm run build    # produção
```
- `VITE_USE_DEMO=true`: dados **fictícios** (`src/utils/demo.ts`), com aviso visível. Em produção use `false`.

## Cadastro e login (páginas públicas: /login e /register)
- `POST API_ROUTES.auth.register` body `{ name, email, password }` → `{ token, user }` (entra logado) ou 201 sem corpo (vai ao login). Controle em `AUTH_CONFIG.autoLoginAfterRegister`.
- `POST API_ROUTES.auth.login` body `{ email, password }` → `{ token, user: { name, email } }`
- Erros: o frontend exibe `response.data.message` quando existir. Sugestão: 409 para e-mail já cadastrado, 422/400 para dados inválidos.
- Token em `sessionStorage`; 401 fora das rotas públicas encerra a sessão.

## Contratos das demais rotas
- `GET dashboard` → `DashboardData` (`src/types/domain.ts`)
- `GET companies.list` (query: name, state, city, segment, hasSite, analyzed, level, page, pageSize) → `{ items, total, page, pageSize }`
- `GET companies.detail` → `Company` (inclui campos de CRM e `contacts`)
- `POST companies.import` `{ searchId, companies }` → `{ imported }`
- `POST/GET companies.audits` → `Audit` / `Audit[]`
- `PATCH crm.deal` `{ status, estimatedValue? }` (id do deal = id da empresa; Kanban montado a partir de `companies.list`)
- `POST crm.contacts` `{ companyId, channel, summary, nextActivity? }`
- ⚠ Fora do contrato inicial: `PATCH/DELETE companies/:id`, `GET prospecting/searches`, `GET audits`.

Ver `BACKEND.md` para o que o backend precisa fornecer (modelo Prisma, CORS, isolamento por usuário).
