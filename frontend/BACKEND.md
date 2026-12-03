# O que o backend precisa fornecer

## Modelo Prisma mínimo para usuários
```prisma
model User {
  id           String   @id @default(uuid())
  name         String
  email        String   @unique
  passwordHash String
  createdAt    DateTime @default(now())
}
```

## POST /auth/register (sugestão)
1. Validar `{ name, email, password }` (zod).
2. Se o e-mail já existir → `409 { "message": "E-mail já cadastrado" }`.
3. Gravar `passwordHash` com **bcrypt/argon2** (nunca a senha pura).
4. Responder `201 { token, user: { name, email } }` (JWT).

## Pontos importantes
- **CORS:** libere a origem do frontend (ex.: `cors({ origin: 'https://seu-frontend' })`).
- **Isolamento por usuário:** como o cadastro é público, TODAS as tabelas (empresas, auditorias, deals, contatos) devem ter `userId`, e cada rota deve filtrar pelo usuário do token. Sem isso, um usuário veria os dados de outro.
- **Rate limit** em `/auth/login` e `/auth/register` (ex.: express-rate-limit) e HTTPS em produção.
- Erros devem vir como `{ "message": "..." }` para o frontend exibir.
