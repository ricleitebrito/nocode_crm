# CLAUDE.md — NoCode CRM

Briefing do projeto para o Claude Code. Fonte de verdade dos requisitos: [`docs/PRD.md`](./docs/PRD.md). Plano de execução: [`docs/PLAN.md`](./docs/PLAN.md).
Idioma: **toda comunicação, UI e mensagens de commit em português do Brasil.** Código (nomes de variáveis, funções, tabelas) em inglês.

---

## 1. Produto

**NoCode CRM** — SaaS de gestão de clientes e vendas, multi-empresa, para PMEs, freelancers e pequenos times comerciais. Alternativa simples e acessível a HubSpot/Pipedrive, focada **apenas em vendas**.

> ⚠️ O PRD cita "PipeFlow CRM" na landing page. Até decisão contrária, o nome oficial é **NoCode CRM** — centralize o nome em `lib/config/site.ts` para facilitar troca.

### Personas
| Persona | Papel | Necessidade |
|---|---|---|
| Dono do negócio | Admin | Cria workspace, convida time, gerencia plano |
| Vendedor | Membro | Cadastra leads, move negócios, registra atividades; pode estar em vários workspaces |
| Freelancer/Consultor | Admin solo | Um workspace por cliente; começa no Free |

### Escopo do MVP
1. **Auth** — Supabase Auth (e-mail/senha + magic link).
2. **Leads/Contatos** — nome, e-mail, telefone, empresa, cargo, status, responsável. Listagem com busca e filtros (status, responsável, data). Página de detalhe com timeline.
3. **Pipeline Kanban** — etapas fixas: `Novo Lead → Contato Realizado → Proposta Enviada → Negociação → Fechado Ganho | Fechado Perdido`. Card de negócio: título, valor (R$), lead, responsável, prazo. Drag-and-drop (@dnd-kit) **persistido no banco**.
4. **Atividades** — tipos `Ligação | E-mail | Reunião | Nota`; campos autor, descrição, data. Timeline cronológica no lead.
5. **Dashboard** — cards (total de leads, negócios abertos, valor do pipeline, taxa de conversão), gráfico de funil (Recharts), negócios do usuário com prazo próximo.
6. **Workspaces** — 1 empresa/time = 1 workspace; convite por e-mail (Resend); papéis `admin` / `member`; troca via dropdown na sidebar; isolamento por **RLS**.
7. **Monetização (Stripe)** — Free: até 2 colaboradores e 50 leads · Pro: ilimitado, **R$ 49/mês**. Stripe Checkout, webhook para ativar/desativar plano, Customer Portal.
8. **Landing page** — Hero, Funcionalidades, Planos e preços, CTA.

**Pós-MVP (backlog do PRD):** calendário, notificações, chat, relatórios/exportação, API pública, upload de arquivos, onboarding guiado.

---

## 2. Stack

| Camada | Tecnologia |
|---|---|
| Framework | Next.js 14 (App Router) + React 18 |
| Linguagem | TypeScript 5 (`strict: true`) |
| UI | Tailwind CSS + shadcn/ui + lucide-react |
| Banco + Auth | Supabase (PostgreSQL, RLS, Auth) via `@supabase/ssr` |
| Pagamentos | Stripe (Checkout, Webhooks, Customer Portal) |
| E-mail | Resend (+ React Email para templates) |
| Drag-and-drop | @dnd-kit |
| Gráficos | Recharts |
| Formulários/validação | react-hook-form + zod |
| Deploy | Vercel (app) + Supabase (banco) |
| Versionamento | Git + GitHub |

Não adicionar dependências fora desta lista sem justificar.

---

## 3. Estrutura de pastas

```
.
├── app/
│   ├── (marketing)/              # Público: landing page
│   │   ├── page.tsx
│   │   └── layout.tsx
│   ├── (auth)/                   # login, cadastro, recuperar senha, aceitar convite
│   │   ├── login/
│   │   ├── signup/
│   │   └── invite/[token]/
│   ├── (app)/                    # Área autenticada (layout com sidebar)
│   │   └── [workspaceSlug]/
│   │       ├── dashboard/
│   │       ├── leads/
│   │       │   └── [leadId]/
│   │       ├── pipeline/
│   │       └── settings/
│   │           ├── members/
│   │           └── billing/
│   ├── api/
│   │   └── webhooks/stripe/route.ts
│   ├── layout.tsx
│   └── globals.css
├── components/
│   ├── ui/                       # shadcn/ui (gerado — não editar à mão sem motivo)
│   ├── layout/                   # sidebar, header, workspace-switcher
│   ├── leads/
│   ├── pipeline/                 # board, column, deal-card
│   ├── activities/
│   ├── dashboard/
│   └── marketing/
├── lib/
│   ├── supabase/
│   │   ├── client.ts             # browser client
│   │   ├── server.ts             # server client (cookies)
│   │   └── middleware.ts
│   ├── stripe/
│   ├── resend/
│   ├── config/
│   │   ├── site.ts               # nome, URLs, metadados
│   │   ├── plans.ts              # limites Free/Pro (fonte única)
│   │   └── pipeline.ts           # etapas: chave, label pt-BR, cor
│   ├── data/                     # leituras por domínio (getLeads, ...) — única porta de acesso a dados
│   ├── mocks/                    # dados mockados da Fase 1 (removidos na Fase 2)
│   ├── validations/              # schemas zod
│   └── utils.ts                  # cn(), formatCurrency(), formatDate()
├── actions/                      # Server Actions por domínio (leads.ts, deals.ts, ...)
├── hooks/
├── types/
│   └── database.ts               # gerado: supabase gen types typescript
├── emails/                       # templates React Email
├── supabase/
│   ├── migrations/               # SQL versionado — única forma de alterar schema
│   └── seed.sql
├── middleware.ts                 # refresh de sessão + proteção de rotas
└── docs/
    ├── PRD.md                    # requisitos
    └── PLAN.md                   # plano de execução por milestones
```

---

## 4. Modelo de dados (base)

Todas as tabelas de domínio têm `workspace_id` e política RLS restringindo a membros do workspace.

- `workspaces` — id, name, slug, plan (`free` | `pro`), stripe_customer_id, stripe_subscription_id, subscription_status
- `workspace_members` — workspace_id, user_id, role (`admin` | `member`)
- `invitations` — workspace_id, email, role, token, expires_at, accepted_at
- `profiles` — id (= auth.users.id), full_name, avatar_url
- `leads` — workspace_id, name, email, phone, company, job_title, status, owner_id
- `deals` — workspace_id, lead_id, title, value_cents, stage, position, owner_id, due_date
- `activities` — workspace_id, lead_id, author_id, type (`call` | `email` | `meeting` | `note`), description, occurred_at

Valores monetários em **centavos (integer)**. Datas em `timestamptz`.

---

## 5. Convenções

### Código
- Arquivos e pastas em `kebab-case`; componentes React em `PascalCase`; hooks `useXxx`.
- **Server Components por padrão.** `"use client"` apenas quando há interatividade (Kanban, formulários, gráficos).
- Mutações via **Server Actions** em `actions/`; Route Handlers só para webhooks e integrações externas.
- Toda entrada validada com **zod** (no client e de novo no server).
- Nunca usar `any`. Tipos do banco vêm de `types/database.ts`.
- Use `cn()` para classes condicionais; não concatene strings de classe.
- Limites de plano lidos sempre de `lib/config/plans.ts` e checados **no servidor**.

### Segurança
- **RLS habilitado em todas as tabelas.** Nenhuma tabela nova sem policy.
- `SUPABASE_SERVICE_ROLE_KEY` e `STRIPE_SECRET_KEY` apenas em código server-side; nunca em `NEXT_PUBLIC_*`.
- Webhook do Stripe: validar assinatura (`stripe.webhooks.constructEvent`) e ser idempotente.
- Permissões de papel (admin vs member) checadas no servidor e refletidas em RLS.

### Banco
- Alterações de schema **somente via migrations** em `supabase/migrations/`.
- Após mudar schema: regenerar `types/database.ts`.
- Indexar FKs e colunas usadas em filtros (`workspace_id`, `owner_id`, `stage`, `status`).

### Localização
- UI 100% em pt-BR. Moeda `Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })`. Datas `dd/MM/yyyy`, fuso `America/Sao_Paulo`.

### Git
- Branch por milestone/feature: `feat/kanban`, `fix/rls-leads`.
- Conventional Commits em português: `feat: adiciona drag-and-drop no pipeline`.

### Variáveis de ambiente (`.env.local`, nunca commitar)
```
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
STRIPE_SECRET_KEY=
STRIPE_WEBHOOK_SECRET=
STRIPE_PRO_PRICE_ID=
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=
RESEND_API_KEY=
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

---

## 6. Identidade visual

**Referências:** Pipedrive (clareza do Kanban), HubSpot (organização de contatos), DataCrazy. **Princípio:** simples, limpo e focado em vendas — menos é mais. Densidade de informação média, muito espaço em branco, hierarquia clara.

### Personalidade
Profissional, confiável, ágil. Sem excesso de gradientes ou ilustrações; cor usada para **significado** (etapa, status, ação), não decoração.

### Paleta (tokens shadcn em `globals.css`)
| Token | Light | Uso |
|---|---|---|
| `--primary` | `#4F46E5` (indigo-600) | Ações principais, links, item ativo da sidebar |
| `--primary-foreground` | `#FFFFFF` | Texto sobre primary |
| `--background` | `#FFFFFF` | Fundo de conteúdo |
| `--muted` | `#F8FAFC` (slate-50) | Fundo do board Kanban, áreas secundárias |
| `--foreground` | `#0F172A` (slate-900) | Texto principal |
| `--muted-foreground` | `#64748B` (slate-500) | Texto secundário, labels |
| `--border` | `#E2E8F0` (slate-200) | Bordas, divisores |
| `--success` | `#16A34A` | Fechado Ganho, valores positivos |
| `--destructive` | `#DC2626` | Fechado Perdido, exclusões, erros |
| `--warning` | `#F59E0B` | Prazos próximos/atrasados |

Suportar **dark mode** desde o início (classe `dark`, via `next-themes`), redefinindo os mesmos tokens.

### Cores das etapas do pipeline
| Etapa | Cor |
|---|---|
| Novo Lead | slate `#64748B` |
| Contato Realizado | sky `#0EA5E9` |
| Proposta Enviada | indigo `#6366F1` |
| Negociação | amber `#F59E0B` |
| Fechado Ganho | green `#16A34A` |
| Fechado Perdido | red `#DC2626` |

Use como faixa/bolinha no cabeçalho da coluna e no badge — não pinte o card inteiro.

### Tipografia
- Fonte: **Inter** (`next/font/google`), fallback system-ui.
- Escala: `text-xs` (meta) · `text-sm` (padrão de UI/tabelas) · `text-base` (corpo) · `text-lg`/`text-xl` (títulos de seção) · `text-2xl font-semibold` (título de página) · landing até `text-5xl font-bold`.
- Números/valores com `tabular-nums`.

### Forma e espaçamento
- Raio: `--radius: 0.5rem` (cards, inputs, botões); badges `rounded-full`.
- Sombras discretas: `shadow-sm` em cards; `shadow-md` no card em arraste.
- Grid de 4px (escala padrão do Tailwind); padding de página `p-6`, gap entre cards `gap-3`.

### Ícones
- **lucide-react**, `size-4` em UI, `size-5` na sidebar.
- Atividades: Ligação `Phone` · E-mail `Mail` · Reunião `CalendarDays` · Nota `StickyNote`.

### Layout da aplicação
- Sidebar fixa à esquerda (~240px, recolhível): workspace switcher no topo, navegação (Dashboard, Leads, Pipeline, Configurações), usuário no rodapé.
- Header com título da página, busca e ação primária (ex.: "+ Novo lead").
- Kanban com rolagem horizontal; colunas ~300px com total de valor (R$) e contagem no cabeçalho.
- Responsivo: sidebar vira drawer abaixo de `md`.

### Estados e acessibilidade
- Todo componente com estados de **loading (skeleton)**, **vazio** (mensagem + CTA) e **erro**.
- Feedback de ações via toast (`sonner`).
- Contraste mínimo WCAG AA; foco visível (`ring`); drag-and-drop acessível por teclado (@dnd-kit já suporta).

---

## 7. Processo / Milestones

Detalhamento completo (branch, entregas com checkbox e commit final de cada milestone) em [`docs/PLAN.md`](./docs/PLAN.md) — **mantenha os checkboxes atualizados** conforme as entregas forem concluídas.

Construir em incrementos entregáveis, testando cada um antes do próximo. **Interface primeiro, backend depois:**

**Fase 1 — Interface (dados mockados)**
0. **Setup** — `chore/setup` — Next.js, TypeScript, Tailwind, shadcn/ui, estrutura de pastas, utils e configs.
1. **Design system e layout base** — `feat/layout-base` — tokens, dark mode, sidebar, header, workspace switcher.
2. **Telas de autenticação** — `feat/auth-ui` — login, cadastro, convite, criação de workspace.
3. **Leads** — `feat/leads-ui` — listagem, busca/filtros, CRUD, página de detalhe.
4. **Atividades** — `feat/activities-ui` — registro e timeline no lead.
5. **Pipeline Kanban** — `feat/kanban-ui` — board, cards, drag-and-drop em estado local.
6. **Dashboard** — `feat/dashboard-ui` — cards de métricas, funil, prazos próximos.
7. **Configurações** — `feat/settings-ui` — workspace, membros, plano e uso.
8. **Landing page** — `feat/landing` — Hero, Funcionalidades, Planos, CTA.
9. **Revisão da interface** — `chore/ui-review` — responsividade, dark mode, acessibilidade.

**Fase 2 — Backend**
10. **Supabase** — `feat/supabase-schema` — migrations, RLS, seed, `types/database.ts`.
11. **Auth + Workspaces** — `feat/auth-workspaces` — Supabase Auth, middleware, criação/troca de workspace.
12. **Leads e atividades no banco** — `feat/leads-backend`.
13. **Pipeline persistido** — `feat/kanban-backend` — `stage`/`position` atômicos.
14. **Dashboard real** — `feat/dashboard-backend` — agregações em SQL.
15. **Colaboração** — `feat/invitations` — convites via Resend, papéis admin/member.
16. **Stripe** — `feat/stripe` — checkout, webhook idempotente, portal, enforcement de limites.
17. **QA** — `chore/qa` — testes de RLS e E2E, revisão de segurança.
18. **Deploy** — `chore/deploy` — Vercel + Supabase produção.

**Regra da Fase 1:** componentes nunca importam `lib/mocks/` diretamente — leituras passam por `lib/data/` e mutações por `actions/`. Na Fase 2 só o corpo dessas funções muda.

## 8. Comandos

```bash
npm run dev        # servidor local
npm run build      # build de produção
npm run lint       # ESLint
npx supabase gen types typescript --project-id <id> > types/database.ts
stripe listen --forward-to localhost:3000/api/webhooks/stripe
```
