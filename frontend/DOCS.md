# LeadHunter Frontend

## Etapa 1 (concluída): fundação
Config do projeto, tema, Axios + interceptors, AuthContext, rotas protegidas, layout (Sidebar/Header), Login.

## Necessidades de backend a confirmar
- `POST /auth/login` deve responder `{ token, user: { name, email } }` (formato assumido).
- Sem endpoint definido: excluir/editar empresa, listar auditorias globais, listar deals/contatos do CRM, histórico de prospecções, configurações. Serão documentados nas etapas correspondentes.

## Rodar
cp .env.example .env && npm install && npm run dev
