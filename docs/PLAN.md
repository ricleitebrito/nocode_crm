# PLAN.md — Plano de execução do NoCode CRM

Plano de construção do MVP descrito em [`PRD.md`](./PRD.md) e [`CLAUDE.md`](../CLAUDE.md).

## Estratégia

O projeto é construído em **duas fases**:

1. **Fase 1 — Interface (M0–M9):** todas as telas do produto prontas e navegáveis, alimentadas por **dados mockados**. Permite validar UX, layout e fluxo antes de qualquer decisão de banco.
2. **Fase 2 — Backend (M10–M18):** Supabase (schema, RLS, Auth), Server Actions, Resend e Stripe substituem os mocks tela a tela, até o deploy.

### Regra que torna a troca mock → backend barata

- Os tipos de domínio (`Lead`, `Deal`, `Activity`, `Workspace`, `Member`) são definidos em `types/` **já no formato do modelo de dados** do CLAUDE.md §4 (valores em centavos, datas ISO, `stage`/`status` em inglês).
- Componentes **nunca** importam mocks diretamente. Toda leitura passa por uma camada `lib/data/` (ex.: `getLeads(workspaceId, filters)`), e toda mutação por funções em `actions/`.
- Na Fase 1, `lib/data/*` e `actions/*` leem/escrevem em `lib/mocks/*`. Na Fase 2, apenas o corpo dessas funções muda — os componentes ficam intactos.

### Convenções de cada milestone

- Uma branch por milestone, criada a partir de `main` atualizada.
- Antes do commit final: `npm run lint` e `npm run build` sem erros + teste manual do fluxo entregue.
- Commit final em Conventional Commits, em pt-BR; merge na `main` via PR.
- Todo componente novo entrega os estados **loading (skeleton)**, **vazio** e **erro**.

---

## Fase 1 — Interface

### M0 — Setup do projeto

**Branch:** `chore/setup`

**Objetivo:** repositório inicializado com a stack base configurada e pronto para desenvolvimento.

**Entregas:**
- [x] `git init`, `.gitignore` (incluindo `.env.local`) e repositório no GitHub
- [x] Next.js 14 (App Router) + React 18 + TypeScript 5 com `strict: true`
- [x] Tailwind CSS configurado
- [x] shadcn/ui inicializado (`components.json`, `components/ui/`)
- [x] ESLint + Prettier (com plugin de ordenação de classes Tailwind)
- [x] Estrutura de pastas do CLAUDE.md §3 criada (`app/`, `components/`, `lib/`, `actions/`, `types/`, `supabase/`, `emails/`, `hooks/`)
- [x] `lib/utils.ts` com `cn()`, `formatCurrency()` (BRL, a partir de centavos) e `formatDate()` (`dd/MM/yyyy`, `America/Sao_Paulo`)
- [x] `lib/config/site.ts` com nome do produto (NoCode CRM), URLs e metadados
- [x] `lib/config/plans.ts` com limites Free/Pro (2 colaboradores, 50 leads / ilimitado, R$ 49)
- [x] `.env.example` com todas as variáveis do CLAUDE.md §5
- [x] `npm run dev`, `npm run lint` e `npm run build` funcionando

**Commit final:** `chore: configura projeto Next.js com Tailwind, shadcn/ui e TypeScript`

---

### M1 — Design system e layout base

**Branch:** `feat/layout-base`

**Objetivo:** identidade visual aplicada e casca da área autenticada (sidebar + header) navegável.

**Entregas:**
- [x] Tokens de cor em `app/globals.css` (light e dark) conforme CLAUDE.md §6, incluindo `--success` e `--warning`
- [x] Cores das 6 etapas do pipeline centralizadas (ex.: `lib/config/pipeline.ts` com label pt-BR, chave e cor)
- [x] Fonte Inter via `next/font/google`; `--radius: 0.5rem`
- [x] Dark mode com `next-themes` + toggle de tema
- [x] Componentes shadcn necessários instalados (button, input, card, badge, dialog, sheet, dropdown-menu, select, table, skeleton, avatar, form, sonner, etc.)
- [x] `<Toaster />` (sonner) no layout raiz
- [x] `components/layout/sidebar.tsx` (~240px, recolhível) com navegação Dashboard, Leads, Pipeline, Configurações e usuário no rodapé
- [x] `components/layout/workspace-switcher.tsx` (dropdown com workspaces mockados)
- [x] Sidebar vira drawer (`Sheet`) abaixo de `md`
- [x] `components/layout/page-header.tsx` (título, busca, ação primária)
- [x] Rotas `app/(app)/[workspaceSlug]/{dashboard,leads,pipeline,settings}` com páginas placeholder
- [x] Componentes genéricos de estado: `EmptyState`, `ErrorState` e skeletons
- [x] Tipos de domínio em `types/` e mocks iniciais em `lib/mocks/` (workspaces, usuários)

**Commit final:** `feat: adiciona design system, tema escuro e layout com sidebar`

---

### M2 — Telas de autenticação

**Branch:** `feat/auth-ui`

**Objetivo:** fluxo de login, cadastro e convite navegável (sem autenticação real).

**Entregas:**
- [x] Layout `app/(auth)/layout.tsx` centralizado com logo
- [x] `/login` — e-mail/senha + aba/opção "Entrar com link mágico"
- [x] `/signup` — nome, e-mail, senha
- [x] Tela de recuperar senha e de "verifique seu e-mail"
- [x] `/invite/[token]` — aceitar convite (estados: válido, expirado, já aceito)
- [x] Tela de onboarding "Criar seu primeiro workspace" (nome → slug gerado)
- [x] Schemas zod em `lib/validations/auth.ts` e `lib/validations/workspace.ts`
- [x] Formulários com react-hook-form + zod, mensagens de erro em pt-BR
- [x] Submit simulado redirecionando para `/[workspaceSlug]/dashboard`

**Commit final:** `feat: adiciona telas de login, cadastro, convite e criação de workspace`

---

### M3 — Leads (interface)

**Branch:** `feat/leads-ui`

**Objetivo:** CRUD de leads completo sobre dados mockados, com listagem, filtros e detalhe.

**Entregas:**
- [x] Mock de ~30 leads em `lib/mocks/leads.ts` + `lib/data/leads.ts` (`getLeads`, `getLeadById`)
- [x] `actions/leads.ts` (`createLead`, `updateLead`, `deleteLead`) operando nos mocks
- [x] Schema zod `lib/validations/lead.ts` (nome, e-mail, telefone, empresa, cargo, status, responsável)
- [x] Listagem em tabela (`components/leads/leads-table.tsx`) com badge de status
- [x] Busca por nome/e-mail/empresa
- [x] Filtros por status, responsável e intervalo de data, refletidos na URL (`searchParams`)
- [x] Paginação
- [x] Dialog/Sheet "Novo lead" e "Editar lead"
- [x] Confirmação de exclusão (`AlertDialog`) + toast
- [x] Página `leads/[leadId]` com perfil completo e área reservada para timeline
- [x] Estados loading, vazio ("Nenhum lead ainda — Cadastrar lead") e erro

**Commit final:** `feat: adiciona listagem, filtros e cadastro de leads com dados mockados`

---

### M4 — Atividades (interface)

**Branch:** `feat/activities-ui`

**Objetivo:** registro de atividades e timeline cronológica na página do lead.

**Entregas:**
- [x] Mock de atividades + `lib/data/activities.ts` (`getActivitiesByLead`)
- [x] `actions/activities.ts` (`createActivity`, `deleteActivity`) operando nos mocks
- [x] Schema zod `lib/validations/activity.ts` (tipo, descrição, data)
- [x] Formulário de nova atividade com seletor de tipo (Ligação, E-mail, Reunião, Nota)
- [x] `components/activities/activity-timeline.tsx` ordenada por `occurred_at` desc
- [x] Ícones por tipo: `Phone`, `Mail`, `CalendarDays`, `StickyNote`
- [x] Autor (avatar + nome) e data formatada em cada item
- [x] Estado vazio na timeline com CTA "Registrar atividade"

**Commit final:** `feat: adiciona registro de atividades e timeline do lead`

---

### M5 — Pipeline Kanban (interface)

**Branch:** `feat/kanban-ui`

**Objetivo:** board Kanban com drag-and-drop funcional em estado local.

**Entregas:**
- [x] Mock de negócios + `lib/data/deals.ts` (`getDealsByWorkspace`)
- [x] `actions/deals.ts` (`createDeal`, `updateDeal`, `moveDeal`, `deleteDeal`) operando nos mocks
- [x] Schema zod `lib/validations/deal.ts` (título, valor, lead, responsável, prazo)
- [x] `components/pipeline/board.tsx` com rolagem horizontal sobre fundo `--muted`
- [x] `components/pipeline/column.tsx` (~300px) com bolinha/faixa da cor da etapa, contagem e total em R$
- [x] `components/pipeline/deal-card.tsx` com título, valor (`tabular-nums`), lead, avatar do responsável e prazo (cor `--warning` se próximo/atrasado)
- [x] Drag-and-drop com @dnd-kit entre colunas e reordenação dentro da coluna (`position`)
- [x] Suporte a teclado (`KeyboardSensor`) e `DragOverlay` com `shadow-md`
- [x] Atualização otimista + chamada a `moveDeal`, com rollback e toast em caso de erro
- [x] Dialog "Novo negócio" e edição ao clicar no card
- [x] Filtro por responsável no header do pipeline

**Commit final:** `feat: adiciona pipeline Kanban com drag-and-drop`

---

### M6 — Dashboard (interface)

**Branch:** `feat/dashboard-ui`

**Objetivo:** painel de métricas de vendas calculadas a partir dos mocks.

**Entregas:**
- [x] `lib/data/dashboard.ts` (`getDashboardMetrics`, `getFunnelData`, `getUpcomingDeals`)
- [x] Cards: total de leads, negócios abertos, valor total do pipeline, taxa de conversão
- [x] Gráfico de funil por etapa com Recharts (cores das etapas), em componente client
- [x] Lista "Meus negócios com prazo próximo" (próximos 7 dias + atrasados destacados)
- [x] Skeletons para cards e gráfico
- [x] Estado vazio para workspace sem dados (CTA para cadastrar lead)

**Commit final:** `feat: adiciona dashboard com métricas e funil de vendas`

---

### M7 — Configurações: membros e plano (interface)

**Branch:** `feat/settings-ui`

**Objetivo:** telas de gestão do workspace, time e assinatura.

**Entregas:**
- [x] `settings/` — dados gerais do workspace (nome, slug)
- [x] `settings/members` — lista de membros com papel (admin/membro), convites pendentes e ação de remover/alterar papel
- [x] Dialog "Convidar colaborador" (e-mail + papel) com schema zod
- [x] `settings/billing` — plano atual, uso (colaboradores x/2, leads x/50) com barra de progresso, botão "Fazer upgrade" e "Gerenciar assinatura"
- [x] Ações de admin ocultas/desabilitadas para membro (papel vindo do mock)
- [x] Aviso de limite atingido reutilizável (`components/billing/limit-banner.tsx`)

**Commit final:** `feat: adiciona telas de configurações, membros e plano`

---

### M8 — Landing page

**Branch:** `feat/landing`

**Objetivo:** página pública de apresentação do produto.

**Entregas:**
- [x] `app/(marketing)/layout.tsx` com header (logo, Entrar, Começar grátis) e footer
- [x] Hero com título, subtítulo, CTA e imagem/print do Kanban
- [x] Seção Funcionalidades (Leads, Pipeline, Atividades, Dashboard, Times)
- [x] Seção Planos e preços (Free vs Pro) lendo de `lib/config/plans.ts`
- [x] CTA final
- [x] Metadados SEO e Open Graph a partir de `lib/config/site.ts`
- [x] Responsiva e com dark mode

**Commit final:** `feat: adiciona landing page com funcionalidades e planos`

---

### M9 — Revisão da interface

**Branch:** `chore/ui-review`

**Objetivo:** fechar a Fase 1 com a interface consistente antes de ligar o backend.

**Entregas:**
- [x] Navegação ponta a ponta: landing → cadastro → workspace → leads → atividade → pipeline → dashboard
- [x] Revisão responsiva (mobile, tablet, desktop) e dark mode em todas as telas
- [x] Revisão de acessibilidade: foco visível, contraste AA, labels, DnD por teclado
- [x] Contraste do `--destructive` no dark mode: texto de erro sobre o card dá 3,7:1 (mínimo AA 4,5:1); clarear o token exige ajustar o fundo dos botões destrutivos (texto branco cairia para 3,76:1)
- [x] Todas as strings em pt-BR; nenhum componente importando `lib/mocks` diretamente
- [x] Remoção de código morto e ajustes de consistência visual

**Commit final:** `chore: revisa consistência, responsividade e acessibilidade da interface`

---

## Fase 2 — Backend

### M10 — Supabase: schema, RLS e tipos

**Branch:** `feat/supabase-schema`

**Objetivo:** banco de dados completo, seguro e versionado.

**Entregas:**
- [x] Projeto Supabase criado (dev) e Supabase CLI configurado localmente (`feat/supabase-core`: CLI como devDependency, sem stack Docker — migrations aplicadas direto no projeto remoto)
- [x] Migration com enums (`workspace_plan`, `member_role`, `lead_status`, `deal_stage`, `activity_type`, `subscription_status`)
- [x] Migration das tabelas `profiles`, `workspaces`, `workspace_members`, `invitations`, `leads`, `deals`, `activities` (CLAUDE.md §4), com FKs compostas garantindo lead/responsável do mesmo workspace
- [x] Trigger que cria `profiles` ao inserir em `auth.users` (+ espelho do e-mail, admin automático ao criar workspace e bloqueio de remoção do último admin)
- [x] Funções auxiliares `is_workspace_member(ws)` e `is_workspace_admin(ws)` (`security definer`, no schema `private`, fora da Data API)
- [x] RLS habilitado em **todas** as tabelas com policies de select/insert/update/delete por membro/admin; `anon` sem acesso e grants por coluna para `authenticated`
- [x] Índices em FKs e colunas filtradas (`workspace_id`, `owner_id`, `stage`, `status`, `lead_id`)
- [x] `supabase/seed.sql` com dados equivalentes aos mocks (3 usuários de teste, senha no cabeçalho do arquivo)
- [x] `types/database.ts` gerado e tipos de domínio derivados dele
- [x] Verificação no advisor de segurança do Supabase sem alertas (+ 18 checagens de RLS com login real)

**Commit final:** `feat: cria schema do banco com RLS e tipos gerados`

---

### M11 — Autenticação e workspaces

**Branch:** `feat/auth-workspaces`

**Objetivo:** usuários reais autenticados, com criação e troca de workspaces isolados.

**Entregas:**
- [x] `lib/supabase/client.ts`, `server.ts`, `admin.ts` e `middleware.ts` com `@supabase/ssr` + `lib/env.ts` validando variáveis (`feat/supabase-core`)
- [x] `middleware.ts` com refresh de sessão (`getClaims`) e proteção de tudo fora das rotas públicas (`lib/auth-paths.ts`), redirecionando para `/login?next=`
- [x] Login e cadastro com e-mail/senha + magic link (só contas existentes) + recuperação de senha, com erros do Supabase Auth traduzidos
- [x] Rota de callback `app/auth/callback` (PKCE `code` e `token_hash`) e logout real no menu do usuário
- [x] `actions/workspaces.ts` — criar/editar workspace via RLS (criador vira admin por trigger), slug único tratado pelo `23505`
- [x] Layout `(app)/[workspaceSlug]` resolve o workspace e valida que o usuário é membro (404 caso contrário)
- [x] Workspace switcher lendo os workspaces reais do usuário
- [x] Redirecionamento pós-login para o último workspace (cookie `last_workspace`) ou onboarding
- [x] Teste manual de isolamento: usuário A não acessa dados do workspace de B (sessões reais do seed: 404 em workspace alheio)
- [x] Fluxo cadastro → confirmação → onboarding → dashboard → logout → login testado com as actions reais e conferido no banco (usuário, perfil, workspace e admin criados); confirmação também validada no navegador
- [x] Link de confirmação aberto em outro navegador (sem o cookie `code-verifier` do PKCE): o e-mail fica confirmado, mas a sessão não é criada — o callback agora explica isso e orienta entrar com a senha (antes dizia "link inválido")
- [ ] Testar no navegador o link mágico e a recuperação de senha (bloqueado pelo limite de 2 e-mails/h do SMTP padrão do Supabase — ver M15)

> Transição até a M12/M15: leads, negócios, atividades, membros e convites ainda leem `lib/mocks/`, agora com os mesmos UUIDs do `supabase/seed.sql` — logado como um usuário do seed, as telas mostram os dados equivalentes. Workspaces criados de verdade aparecem vazios nessas telas, e aceitar convite ainda não cria o membro no banco (M15).

**Commit final:** `feat: integra autenticação Supabase e gestão de workspaces`

---

### M12 — Leads e atividades no banco

**Branch:** `feat/leads-backend`

**Objetivo:** substituir os mocks de leads e atividades por dados reais.

**Entregas:**
- [x] `lib/data/leads.ts` com queries Supabase (busca, filtros, paginação no servidor) — busca sem acento via coluna gerada `search_text` (`unaccent` + índice trigram), datas no fuso de São Paulo, responsável por embed na FK composta
- [x] `actions/leads.ts` com validação zod no servidor, checagem de membro e `revalidatePath` (limite de leads do plano checado no servidor)
- [x] `lib/data/activities.ts` e `actions/activities.ts` reais (autor = usuário logado: default `auth.uid()` sem grant de insert em `author_id` + policy)
- [x] Erros do banco traduzidos para mensagens pt-BR via toast (`lib/supabase/errors.ts`)
- [x] Remoção dos mocks de leads e atividades (`getWorkspaceMembers` também passou a ler do banco; negócios mockados apontam para os UUIDs dos leads do seed)
- [x] Performance de RLS (revisão M11, skill supabase-postgres-best-practices): as policies de `leads`/`deals`/`activities` avaliam `private.is_workspace_member(workspace_id)` **por linha** (EXPLAIN: `Filter` em cada linha lida). Trocar por `workspace_id in (select private.current_user_workspace_ids())` — função que devolve os workspaces do usuário, avaliada uma vez (InitPlan) — via migration, e conferir o EXPLAIN antes/depois — antes: `Filter: private.is_workspace_member(workspace_id)` por linha; depois: `hashed SubPlan` executado uma vez (`loops=1`)
- [x] Testes com sessões reais do seed (25 checagens: busca, paginação, isolamento, FK de responsável, autor forçado, exclusão por admin, cascata) e telas renderizadas com login


**Commit final:** `feat: persiste leads e atividades no Supabase`

---

### M13 — Pipeline persistido

**Branch:** `feat/kanban-backend`

**Objetivo:** negócios e drag-and-drop persistidos no banco.

**Entregas:**
- [x] `lib/data/deals.ts` real, com join de lead e responsável (embed pelas FKs compostas)
- [x] `actions/deals.ts` real com validação zod (lead e responsável conferidos no servidor; novo negócio entra no fim da coluna)
- [x] `moveDeal` atualizando `stage` e `position` de forma atômica (função RPC no Postgres via migration) — `public.move_deal` (`security invoker`, respeita RLS), trava por workspace (`pg_advisory_xact_lock`) e renumera origem e destino; movimentos simultâneos mantêm posições contíguas
- [x] Atualização otimista mantida, com rollback em erro
- [x] Remoção dos mocks de negócios (o dashboard passa a refletir os negócios reais; agregação em SQL fica para a M14)
- [x] Testes: 10 checagens da RPC com sessões reais (reordenar, trocar de coluna, vizinho inválido, isolamento, `anon`, concorrência) + E2E no Chrome headless (arraste por teclado conferido no banco e após reload, lead criado pelo formulário persistido, busca/filtro e dashboard batendo com o banco)

**Commit final:** `feat: persiste negócios e drag-and-drop do pipeline`

---

### M14 — Dashboard com dados reais

**Branch:** `feat/dashboard-backend`

**Objetivo:** métricas calculadas no banco.

**Entregas:**
- [x] Agregações em SQL (view ou função RPC) para cards e funil, respeitando RLS — `get_dashboard_metrics` e `get_deal_funnel` (`security invoker`; fora do workspace tudo dá zero; funil inclui etapas vazias)
- [x] Taxa de conversão = ganhos / (ganhos + perdidos), com tratamento de divisão por zero (`nullif` → `null`, exibido como "—")
- [x] Negócios do usuário logado com prazo próximo (filtro de etapa, responsável e prazo no banco, ordenado por prazo e valor)
- [x] Remoção dos mocks restantes de dashboard
- [x] Testes: métricas e funil iguais a um cálculo independente em 3 workspaces (inclusive vazio), isolamento e `anon`, prazos próximos na mesma ordem + dashboard no Chrome headless atualizando após um negócio ganho

**Commit final:** `feat: calcula métricas do dashboard a partir do banco`

---

### M15 — Colaboração: convites e papéis

**Branch:** `feat/invitations`

**Objetivo:** convidar colaboradores por e-mail e aplicar permissões de papel.

**Entregas:**
- [x] `lib/resend/` com client e domínio de envio configurado — `RESEND_FROM_EMAIL` (padrão: domínio de testes `onboarding@resend.dev`, que só entrega para o dono da conta e os endereços de teste do Resend); falha no envio não desfaz o convite e a tela orienta copiar o link
- [x] Template `emails/invitation.tsx` (React Email) em pt-BR, com versão em texto
- [x] `actions/invitations.ts` — criar convite (somente admin), token seguro, `expires_at`, reenviar e cancelar (em `actions/members.ts`; token de 32 bytes do banco, renovado no reenvio; convite expirado para o mesmo e-mail é renovado)
- [x] `/invite/[token]` real: valida token, exige login/cadastro com o e-mail convidado, cria `workspace_members` e marca `accepted_at` (service role no servidor; o convite é reivindicado antes de criar o membro, e devolvido se a criação falhar)
- [x] Alterar papel e remover membro (somente admin; impedir remover o último admin)
- [x] Permissões checadas no servidor e refletidas nas policies RLS — migration `members_via_invitation_only`: admin não insere mais membros direto pela Data API (antes podia adicionar qualquer usuário e passar a ler o e-mail dele)
- [x] Testes: 8 checagens de RLS (membro sem acesso a convites/papéis, último admin, `accepted_at` sem grant) + E2E no Chrome com 3 usuários (convidar com envio pelo Resend, duplicado, mudar papel, link aberto por outro e-mail, aceitar, reabrir link aceito, remover membro e perda de acesso, falha de envio com aviso, cancelar convite)
- [ ] SMTP próprio no Supabase Auth (Resend via SMTP): o SMTP padrão envia só 2 e-mails/h e apenas para membros do time do projeto — **pendente: exige domínio verificado no Resend** (com `onboarding@resend.dev` o Auth só conseguiria mandar e-mail para o dono da conta) e configuração no painel do Supabase
- [ ] Templates de e-mail do Supabase Auth com link `token_hash` para `/auth/callback` (já suportado), para a confirmação funcionar mesmo aberta em outro navegador/dispositivo — **pendente: configuração no painel do Supabase** (Authentication → Email Templates)

**Commit final:** `feat: adiciona convites por e-mail e permissões de admin e membro`

---

### M16 — Monetização com Stripe

**Branch:** `feat/stripe`

**Objetivo:** plano Pro pago e limites do Free aplicados no servidor.

**Entregas:**
- [ ] Produto e preço Pro (R$ 49/mês, BRL) no Stripe; `STRIPE_PRO_PRICE_ID` no env
- [ ] `lib/stripe/` com client server-side
- [ ] `actions/billing.ts` — `createCheckoutSession` (cria/reutiliza `stripe_customer_id`) e `createPortalSession` (somente admin)
- [ ] `app/api/webhooks/stripe/route.ts` com `constructEvent` e idempotência (tabela `stripe_events` via migration)
- [ ] Eventos tratados: `checkout.session.completed`, `customer.subscription.updated`, `customer.subscription.deleted`
- [ ] Atualização de `plan`, `subscription_status` e `stripe_subscription_id` no workspace
- [ ] Enforcement no servidor: bloqueio de novo lead acima de 50 e de novo membro/convite acima de 2 no Free, lendo `lib/config/plans.ts`
- [ ] Banner de limite e tela de billing com dados reais
- [ ] Teste com `stripe listen` e cartões de teste (sucesso, recusa, cancelamento)

**Pendências da revisão de RLS (M10):**
- [ ] Limites do Free contornáveis via Data API: hoje `authenticated` pode inserir em `leads` e o admin em `workspace_members` direto pelo PostgREST, sem passar pelas Server Actions. Fechar com trigger no banco que valide o limite do plano **ou** revogar o `insert` do `authenticated` e inserir só via service role no servidor
- [ ] Admin pode inserir qualquer `user_id` em `workspace_members` sem convite (policy `workspace_members_insert_admin`). Restringir a criação de membros ao aceite de convite no servidor (service role) e remover o grant de `insert` para `authenticated`
- [ ] Ativar *Leaked password protection* no Supabase (Auth → Password security) — aviso do security advisor
- [ ] Reavaliar os índices apontados como não usados pelo performance advisor (esperado com banco vazio; conferir após uso real)

**Commit final:** `feat: integra Stripe com checkout, webhook, portal e limites de plano`

---

### M17 — QA e endurecimento

**Branch:** `chore/qa`

**Objetivo:** garantir qualidade e segurança antes de produção.

**Entregas:**
- [ ] Testes de RLS: membro de outro workspace não lê nem altera dados (SQL ou testes automatizados)
- [ ] Testes E2E dos fluxos críticos (cadastro → workspace → lead → negócio → mover etapa; convite; upgrade)
- [ ] Revisão de segurança: nenhuma chave secreta em `NEXT_PUBLIC_*`, validação zod em todas as actions
- [ ] Páginas `not-found` e `error` customizadas
- [ ] Revisão de performance (consultas indexadas, Server Components, bundle)
- [ ] Reduzir a expiração do JWT no Supabase Auth (hoje 1h): após o logout a sessão é revogada (refresh e `/auth/v1/user` recusados), mas um access token já emitido segue válido no `getClaims()` e na Data API até expirar

**Commit final:** `chore: adiciona testes de RLS e E2E e revisa segurança`

---

### M18 — Deploy

**Branch:** `chore/deploy`

**Objetivo:** aplicação em produção na Vercel com Supabase de produção.

**Entregas:**
- [ ] Projeto Supabase de produção com migrations aplicadas
- [ ] URLs de redirecionamento de Auth configuradas para o domínio de produção
- [ ] Projeto Vercel conectado ao GitHub com variáveis de ambiente de produção
- [ ] Domínio de envio do Resend verificado (SPF/DKIM)
- [ ] Stripe em modo live: produto, preço e endpoint de webhook de produção
- [ ] Smoke test em produção: cadastro, login, CRUD, Kanban, convite e checkout
- [ ] README com instruções de setup local e deploy

**Commit final:** `chore: configura deploy de produção na Vercel e Supabase`

---

## Pós-MVP (backlog)

Fora do escopo deste plano, conforme PRD: calendário, notificações, chat/mensagens, relatórios e exportação, API pública/integrações, upload de arquivos e onboarding guiado.
