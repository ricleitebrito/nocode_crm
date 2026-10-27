# NoCode CRM

SaaS de gestão de clientes e vendas, multi-empresa, para PMEs, freelancers e pequenos times comerciais. Uma alternativa simples e acessível a HubSpot e Pipedrive, focada **apenas em vendas**.

> 🚧 Projeto em desenvolvimento — veja o andamento em [`docs/PLAN.md`](./docs/PLAN.md).

## Funcionalidades (MVP)

- **Autenticação** — e-mail/senha e link mágico (Supabase Auth)
- **Leads e contatos** — cadastro, busca, filtros por status/responsável/data e página de detalhe com timeline
- **Pipeline Kanban** — etapas `Novo Lead → Contato Realizado → Proposta Enviada → Negociação → Fechado Ganho | Fechado Perdido`, com drag-and-drop persistido no banco
- **Atividades** — ligações, e-mails, reuniões e notas em ordem cronológica no lead
- **Dashboard** — total de leads, negócios abertos, valor do pipeline, taxa de conversão, funil e prazos próximos
- **Workspaces** — uma empresa/time por workspace, convites por e-mail, papéis `admin` e `member`, isolamento por RLS
- **Planos** — Free (até 2 colaboradores e 50 leads) e Pro (ilimitado, R$ 49/mês) via Stripe

## Stack

| Camada                | Tecnologia                                      |
| --------------------- | ----------------------------------------------- |
| Framework             | Next.js 14 (App Router) + React 18              |
| Linguagem             | TypeScript 5 (`strict`)                         |
| UI                    | Tailwind CSS + shadcn/ui + lucide-react         |
| Banco e autenticação  | Supabase (PostgreSQL, RLS, Auth) via `@supabase/ssr` |
| Pagamentos            | Stripe (Checkout, Webhooks, Customer Portal)    |
| E-mail                | Resend + React Email                            |
| Drag-and-drop         | @dnd-kit                                        |
| Gráficos              | Recharts                                        |
| Formulários           | react-hook-form + zod                           |
| Deploy                | Vercel (app) + Supabase (banco)                 |

## Como rodar localmente

**Pré-requisitos:** Node.js 18.17+ e npm.

```bash
git clone https://github.com/ricleitebrito/nocode_crm.git
cd nocode_crm
npm install
cp .env.example .env.local   # preencha as variáveis
npm run dev                  # http://localhost:3000
```

### Variáveis de ambiente

Definidas em `.env.local` (nunca commitar). Modelo em [`.env.example`](./.env.example).

| Variável                             | Descrição                                     |
| ------------------------------------ | --------------------------------------------- |
| `NEXT_PUBLIC_SUPABASE_URL`           | URL do projeto Supabase                       |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY`      | Chave pública (anon) do Supabase              |
| `SUPABASE_SERVICE_ROLE_KEY`          | Chave service role — **somente servidor**     |
| `STRIPE_SECRET_KEY`                  | Chave secreta do Stripe — **somente servidor** |
| `STRIPE_WEBHOOK_SECRET`              | Segredo de assinatura do webhook do Stripe    |
| `STRIPE_PRO_PRICE_ID`                | ID do preço do plano Pro                      |
| `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` | Chave publicável do Stripe                    |
| `RESEND_API_KEY`                     | Chave da API do Resend                        |
| `NEXT_PUBLIC_APP_URL`                | URL base da aplicação                         |

> Na Fase 1 (interface com dados mockados) as variáveis ainda não são necessárias.

## Scripts

| Comando                | O que faz                                  |
| ---------------------- | ------------------------------------------ |
| `npm run dev`          | Servidor de desenvolvimento                |
| `npm run build`        | Build de produção                          |
| `npm run start`        | Serve o build de produção                  |
| `npm run lint`         | ESLint                                     |
| `npm run typecheck`    | Checagem de tipos (`tsc --noEmit`)         |
| `npm run format`       | Formata o código com Prettier              |
| `npm run format:check` | Verifica a formatação sem alterar arquivos |

## Estrutura de pastas

```
app/
  (marketing)/        landing page pública
  (auth)/             login, cadastro, convite
  (app)/[workspaceSlug]/  área autenticada: dashboard, leads, pipeline, settings
  api/webhooks/stripe/    webhook do Stripe
components/           ui (shadcn), layout, leads, pipeline, activities, dashboard, marketing
lib/
  config/             site.ts, plans.ts — fontes únicas de nome e limites de plano
  data/               leituras por domínio (única porta de acesso a dados)
  mocks/              dados mockados da Fase 1
  supabase/ stripe/ resend/ validations/
  utils.ts            cn(), formatCurrency(), formatDate()
actions/              Server Actions por domínio
hooks/  types/  emails/
supabase/migrations/  schema versionado (única forma de alterar o banco)
docs/                 PRD e plano de execução
```

## Roadmap

O projeto é construído em duas fases:

1. **Fase 1 — Interface:** todas as telas navegáveis com dados mockados (M0–M9).
2. **Fase 2 — Backend:** Supabase, autenticação, convites, Stripe e deploy substituem os mocks (M10–M18).

Detalhes, branches e checklists de cada milestone em [`docs/PLAN.md`](./docs/PLAN.md). Requisitos em [`docs/PRD.md`](./docs/PRD.md).

## Convenções

- Código em inglês; UI, documentação e commits em **português do Brasil**.
- Uma branch por milestone (`feat/kanban`, `fix/rls-leads`) e [Conventional Commits](https://www.conventionalcommits.org/pt-br/) (`feat: adiciona drag-and-drop no pipeline`).
- Valores monetários em centavos; datas `dd/MM/yyyy` no fuso `America/Sao_Paulo`.
- RLS habilitado em todas as tabelas; segredos apenas no servidor.

Mais detalhes em [`CLAUDE.md`](./CLAUDE.md).
