-- =============================================================================
-- NoCode CRM — RLS, helpers de autorização e grants
-- Modelo: cada linha pertence a um workspace; só membros enxergam/alteram.
-- Admin gerencia workspace, membros e convites (CLAUDE.md §5 Segurança).
-- =============================================================================

-- -----------------------------------------------------------------------------
-- Helpers (security definer: leem workspace_members sem recursão de RLS).
-- Ficam em `private`, fora da Data API, e sempre filtram por auth.uid().
-- -----------------------------------------------------------------------------
create function private.is_workspace_member(ws uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.workspace_members m
    where m.workspace_id = ws and m.user_id = (select auth.uid())
  );
$$;

create function private.is_workspace_admin(ws uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.workspace_members m
    where m.workspace_id = ws and m.user_id = (select auth.uid()) and m.role = 'admin'
  );
$$;

-- O usuário atual compartilha algum workspace com `other_user`?
create function private.shares_workspace_with(other_user uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.workspace_members mine
    join public.workspace_members theirs on theirs.workspace_id = mine.workspace_id
    where mine.user_id = (select auth.uid()) and theirs.user_id = other_user
  );
$$;

revoke all on schema private from public, anon;
grant usage on schema private to authenticated;
revoke all on all functions in schema private from public, anon, authenticated;
grant execute on function
  private.is_workspace_member(uuid),
  private.is_workspace_admin(uuid),
  private.shares_workspace_with(uuid)
  to authenticated;

-- -----------------------------------------------------------------------------
-- Grants: nada para `anon`; `authenticated` só nas colunas que o app altera.
-- Campos de sistema (ids, workspace_id em updates, Stripe, autoria, timestamps)
-- ficam a cargo de defaults, triggers ou da service role.
-- -----------------------------------------------------------------------------
revoke all on all tables in schema public from anon, authenticated;
alter default privileges in schema public revoke all on tables from anon;
alter default privileges in schema public revoke all on functions from anon;
alter default privileges in schema public revoke all on sequences from anon;

grant select on public.profiles to authenticated;
grant update (full_name, avatar_url) on public.profiles to authenticated;

grant select, delete on public.workspaces to authenticated;
grant insert (name, slug) on public.workspaces to authenticated;
grant update (name, slug) on public.workspaces to authenticated;

grant select, delete on public.workspace_members to authenticated;
grant insert (workspace_id, user_id, role) on public.workspace_members to authenticated;
grant update (role) on public.workspace_members to authenticated;

grant select, delete on public.invitations to authenticated;
grant insert (workspace_id, email, role, expires_at) on public.invitations to authenticated;
grant update (role, token, expires_at) on public.invitations to authenticated;

grant select, delete on public.leads to authenticated;
grant insert (workspace_id, name, email, phone, company, job_title, status, owner_id)
  on public.leads to authenticated;
grant update (name, email, phone, company, job_title, status, owner_id)
  on public.leads to authenticated;

grant select, delete on public.deals to authenticated;
grant insert (workspace_id, lead_id, title, value_cents, stage, position, owner_id, due_date)
  on public.deals to authenticated;
grant update (lead_id, title, value_cents, stage, position, owner_id, due_date)
  on public.deals to authenticated;

grant select, delete on public.activities to authenticated;
grant insert (workspace_id, lead_id, type, description, occurred_at)
  on public.activities to authenticated;
grant update (type, description, occurred_at) on public.activities to authenticated;

-- -----------------------------------------------------------------------------
-- RLS
-- -----------------------------------------------------------------------------
alter table public.profiles enable row level security;
alter table public.workspaces enable row level security;
alter table public.workspace_members enable row level security;
alter table public.invitations enable row level security;
alter table public.leads enable row level security;
alter table public.deals enable row level security;
alter table public.activities enable row level security;

-- profiles: o próprio perfil e o de quem divide workspace comigo.
create policy "profiles_select_self_or_teammates" on public.profiles
  for select to authenticated
  using (id = (select auth.uid()) or private.shares_workspace_with(id));

create policy "profiles_update_self" on public.profiles
  for update to authenticated
  using (id = (select auth.uid()))
  with check (id = (select auth.uid()));

-- workspaces
-- `created_by` no select permite o `insert ... returning` antes de a
-- associação de admin (trigger) ficar visível.
create policy "workspaces_select_member" on public.workspaces
  for select to authenticated
  using (private.is_workspace_member(id) or created_by = (select auth.uid()));

create policy "workspaces_insert_self" on public.workspaces
  for insert to authenticated
  with check (created_by = (select auth.uid()));

create policy "workspaces_update_admin" on public.workspaces
  for update to authenticated
  using (private.is_workspace_admin(id))
  with check (private.is_workspace_admin(id));

create policy "workspaces_delete_admin" on public.workspaces
  for delete to authenticated
  using (private.is_workspace_admin(id));

-- workspace_members: membros veem o time; admin gerencia; qualquer um pode sair.
create policy "workspace_members_select_member" on public.workspace_members
  for select to authenticated
  using (private.is_workspace_member(workspace_id));

create policy "workspace_members_insert_admin" on public.workspace_members
  for insert to authenticated
  with check (private.is_workspace_admin(workspace_id));

create policy "workspace_members_update_admin" on public.workspace_members
  for update to authenticated
  using (private.is_workspace_admin(workspace_id))
  with check (private.is_workspace_admin(workspace_id));

create policy "workspace_members_delete_admin_or_self" on public.workspace_members
  for delete to authenticated
  using (private.is_workspace_admin(workspace_id) or user_id = (select auth.uid()));

-- invitations: só admin. O aceite (convidado ainda não é membro) roda no
-- servidor com service role, validando token e e-mail (M15).
create policy "invitations_select_admin" on public.invitations
  for select to authenticated
  using (private.is_workspace_admin(workspace_id));

create policy "invitations_insert_admin" on public.invitations
  for insert to authenticated
  with check (private.is_workspace_admin(workspace_id) and invited_by = (select auth.uid()));

create policy "invitations_update_admin" on public.invitations
  for update to authenticated
  using (private.is_workspace_admin(workspace_id))
  with check (private.is_workspace_admin(workspace_id));

create policy "invitations_delete_admin" on public.invitations
  for delete to authenticated
  using (private.is_workspace_admin(workspace_id));

-- leads: qualquer membro do workspace.
create policy "leads_select_member" on public.leads
  for select to authenticated
  using (private.is_workspace_member(workspace_id));

create policy "leads_insert_member" on public.leads
  for insert to authenticated
  with check (private.is_workspace_member(workspace_id));

create policy "leads_update_member" on public.leads
  for update to authenticated
  using (private.is_workspace_member(workspace_id))
  with check (private.is_workspace_member(workspace_id));

create policy "leads_delete_member" on public.leads
  for delete to authenticated
  using (private.is_workspace_member(workspace_id));

-- deals: qualquer membro do workspace.
create policy "deals_select_member" on public.deals
  for select to authenticated
  using (private.is_workspace_member(workspace_id));

create policy "deals_insert_member" on public.deals
  for insert to authenticated
  with check (private.is_workspace_member(workspace_id));

create policy "deals_update_member" on public.deals
  for update to authenticated
  using (private.is_workspace_member(workspace_id))
  with check (private.is_workspace_member(workspace_id));

create policy "deals_delete_member" on public.deals
  for delete to authenticated
  using (private.is_workspace_member(workspace_id));

-- activities: membros leem e registram (como si mesmos); edita o autor;
-- exclui o autor ou um admin.
create policy "activities_select_member" on public.activities
  for select to authenticated
  using (private.is_workspace_member(workspace_id));

create policy "activities_insert_member_as_self" on public.activities
  for insert to authenticated
  with check (
    private.is_workspace_member(workspace_id) and author_id = (select auth.uid())
  );

create policy "activities_update_author" on public.activities
  for update to authenticated
  using (private.is_workspace_member(workspace_id) and author_id = (select auth.uid()))
  with check (private.is_workspace_member(workspace_id) and author_id = (select auth.uid()));

create policy "activities_delete_author_or_admin" on public.activities
  for delete to authenticated
  using (
    private.is_workspace_member(workspace_id)
    and (author_id = (select auth.uid()) or private.is_workspace_admin(workspace_id))
  );
