-- =============================================================================
-- NoCode CRM — schema inicial (CLAUDE.md §4)
-- Tabelas de domínio, enums, índices e triggers. RLS e grants: 20261102210619_rls_policies.sql
-- =============================================================================

-- Schema não exposto pela Data API: funções internas (triggers, helpers de RLS).
create schema if not exists private;

-- -----------------------------------------------------------------------------
-- Enums
-- -----------------------------------------------------------------------------
create type public.workspace_plan as enum ('free', 'pro');
create type public.member_role as enum ('admin', 'member');
create type public.subscription_status as enum (
  'active', 'trialing', 'past_due', 'canceled', 'incomplete', 'unpaid'
);
create type public.lead_status as enum (
  'new', 'contacted', 'qualified', 'unqualified', 'customer'
);
create type public.deal_stage as enum (
  'new_lead', 'contacted', 'proposal_sent', 'negotiation', 'won', 'lost'
);
create type public.activity_type as enum ('call', 'email', 'meeting', 'note');

-- -----------------------------------------------------------------------------
-- Utilitário: updated_at automático
-- -----------------------------------------------------------------------------
create function private.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

-- -----------------------------------------------------------------------------
-- profiles (1:1 com auth.users)
-- `email` é espelhado de auth.users (que não é exposto) para a tela de membros.
-- -----------------------------------------------------------------------------
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null default '' check (char_length(full_name) <= 80),
  email text not null,
  avatar_url text check (char_length(avatar_url) <= 2048),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger profiles_set_updated_at
  before update on public.profiles
  for each row execute function private.set_updated_at();

-- Cria o perfil no cadastro. `full_name` vem do metadata do signup — usado só
-- para exibição, nunca para autorização.
create function private.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, full_name, email)
  values (
    new.id,
    left(coalesce(new.raw_user_meta_data ->> 'full_name', ''), 80),
    coalesce(new.email, '')
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function private.handle_new_user();

-- Mantém o e-mail espelhado quando o usuário troca de e-mail.
create function private.handle_user_email_change()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  update public.profiles set email = coalesce(new.email, '') where id = new.id;
  return new;
end;
$$;

create trigger on_auth_user_email_changed
  after update of email on auth.users
  for each row
  when (old.email is distinct from new.email)
  execute function private.handle_user_email_change();

-- -----------------------------------------------------------------------------
-- workspaces
-- Campos do Stripe só são alterados pelo servidor (service role, webhook).
-- -----------------------------------------------------------------------------
create table public.workspaces (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 2 and 60),
  slug text not null unique
    check (char_length(slug) between 3 and 48 and slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  plan public.workspace_plan not null default 'free',
  stripe_customer_id text unique,
  stripe_subscription_id text unique,
  subscription_status public.subscription_status,
  created_by uuid default auth.uid() references public.profiles (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index workspaces_created_by_idx on public.workspaces (created_by);

create trigger workspaces_set_updated_at
  before update on public.workspaces
  for each row execute function private.set_updated_at();

-- -----------------------------------------------------------------------------
-- workspace_members
-- -----------------------------------------------------------------------------
create table public.workspace_members (
  workspace_id uuid not null references public.workspaces (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  role public.member_role not null default 'member',
  created_at timestamptz not null default now(),
  primary key (workspace_id, user_id)
);

-- A PK cobre buscas por workspace; este índice cobre "workspaces do usuário" (RLS).
create index workspace_members_user_id_idx on public.workspace_members (user_id, workspace_id);

-- Quem cria o workspace vira admin dele (na mesma transação do insert).
create function private.handle_new_workspace()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.created_by is not null then
    insert into public.workspace_members (workspace_id, user_id, role)
    values (new.id, new.created_by, 'admin');
  end if;
  return new;
end;
$$;

create trigger on_workspace_created
  after insert on public.workspaces
  for each row execute function private.handle_new_workspace();

-- Todo workspace precisa manter pelo menos um admin.
-- Não bloqueia quando o próprio workspace está sendo excluído (cascade).
-- security definer: a checagem precisa enxergar todos os membros, mesmo quando
-- quem dispara é o próprio admin saindo (e que já não passa na RLS).
create function private.ensure_workspace_has_admin()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if old.role = 'admin'
    and (tg_op = 'DELETE' or new.role <> 'admin')
    and exists (select 1 from public.workspaces w where w.id = old.workspace_id)
    and not exists (
      select 1 from public.workspace_members m
      where m.workspace_id = old.workspace_id
        and m.role = 'admin'
        and m.user_id <> old.user_id
    )
  then
    raise exception 'O workspace precisa ter pelo menos um administrador.'
      using errcode = 'P0001', hint = 'last_admin';
  end if;
  return coalesce(new, old);
end;
$$;

create trigger workspace_members_keep_admin
  after update of role or delete on public.workspace_members
  for each row execute function private.ensure_workspace_has_admin();

-- -----------------------------------------------------------------------------
-- invitations
-- -----------------------------------------------------------------------------
create table public.invitations (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces (id) on delete cascade,
  email text not null check (char_length(email) <= 254 and email = lower(email)),
  role public.member_role not null default 'member',
  token text not null unique default encode(extensions.gen_random_bytes(32), 'hex'),
  invited_by uuid default auth.uid() references public.profiles (id) on delete set null,
  expires_at timestamptz not null default (now() + interval '7 days'),
  accepted_at timestamptz,
  created_at timestamptz not null default now()
);

create index invitations_workspace_id_idx on public.invitations (workspace_id);
create index invitations_invited_by_idx on public.invitations (invited_by);
-- No máximo um convite pendente por e-mail em cada workspace.
create unique index invitations_pending_email_key
  on public.invitations (workspace_id, email)
  where accepted_at is null;

-- -----------------------------------------------------------------------------
-- leads
-- O responsável precisa ser membro do workspace (FK composta); se ele sair do
-- workspace, o lead fica sem responsável.
-- -----------------------------------------------------------------------------
create table public.leads (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces (id) on delete cascade,
  name text not null check (char_length(name) between 1 and 120),
  email text check (char_length(email) <= 254),
  phone text check (char_length(phone) <= 40),
  company text check (char_length(company) <= 120),
  job_title text check (char_length(job_title) <= 120),
  status public.lead_status not null default 'new',
  owner_id uuid,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  -- Alvo das FKs compostas de deals/activities (garante mesmo workspace).
  unique (workspace_id, id),
  foreign key (workspace_id, owner_id)
    references public.workspace_members (workspace_id, user_id)
    on delete set null (owner_id)
);

create index leads_workspace_created_at_idx on public.leads (workspace_id, created_at desc);
create index leads_workspace_status_idx on public.leads (workspace_id, status);
create index leads_workspace_owner_idx on public.leads (workspace_id, owner_id);

create trigger leads_set_updated_at
  before update on public.leads
  for each row execute function private.set_updated_at();

-- -----------------------------------------------------------------------------
-- deals
-- -----------------------------------------------------------------------------
create table public.deals (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces (id) on delete cascade,
  lead_id uuid not null,
  title text not null check (char_length(title) between 1 and 120),
  value_cents bigint not null default 0 check (value_cents >= 0),
  stage public.deal_stage not null default 'new_lead',
  position integer not null default 0 check (position >= 0),
  owner_id uuid,
  due_date date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  foreign key (workspace_id, lead_id)
    references public.leads (workspace_id, id)
    on delete cascade,
  foreign key (workspace_id, owner_id)
    references public.workspace_members (workspace_id, user_id)
    on delete set null (owner_id)
);

create index deals_workspace_stage_position_idx on public.deals (workspace_id, stage, position);
create index deals_workspace_owner_idx on public.deals (workspace_id, owner_id);
create index deals_workspace_lead_idx on public.deals (workspace_id, lead_id);
create index deals_workspace_due_date_idx on public.deals (workspace_id, due_date)
  where due_date is not null;

create trigger deals_set_updated_at
  before update on public.deals
  for each row execute function private.set_updated_at();

-- -----------------------------------------------------------------------------
-- activities
-- O autor pode deixar o sistema; a atividade fica no histórico sem autor.
-- -----------------------------------------------------------------------------
create table public.activities (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces (id) on delete cascade,
  lead_id uuid not null,
  author_id uuid default auth.uid() references public.profiles (id) on delete set null,
  type public.activity_type not null,
  description text not null check (char_length(description) between 1 and 2000),
  occurred_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  foreign key (workspace_id, lead_id)
    references public.leads (workspace_id, id)
    on delete cascade
);

create index activities_workspace_lead_occurred_idx
  on public.activities (workspace_id, lead_id, occurred_at desc);
create index activities_author_id_idx on public.activities (author_id);
