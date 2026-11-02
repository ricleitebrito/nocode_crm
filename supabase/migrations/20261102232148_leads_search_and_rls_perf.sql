-- =============================================================================
-- NoCode CRM — M12: busca de leads sem acento + performance de RLS
-- =============================================================================

-- -----------------------------------------------------------------------------
-- Performance de RLS
-- `private.is_workspace_member(workspace_id)` era avaliada por linha (Filter).
-- Estas funções devolvem os workspaces do usuário de uma vez; dentro de
-- `(select ...)` o planner as executa uma única vez (InitPlan/hashed SubPlan).
-- -----------------------------------------------------------------------------
create function private.current_user_workspace_ids()
returns setof uuid
language sql
stable
security definer
set search_path = ''
as $$
  select m.workspace_id from public.workspace_members m
  where m.user_id = (select auth.uid());
$$;

create function private.current_user_admin_workspace_ids()
returns setof uuid
language sql
stable
security definer
set search_path = ''
as $$
  select m.workspace_id from public.workspace_members m
  where m.user_id = (select auth.uid()) and m.role = 'admin';
$$;

revoke all on function
  private.current_user_workspace_ids(),
  private.current_user_admin_workspace_ids()
  from public, anon;
grant execute on function
  private.current_user_workspace_ids(),
  private.current_user_admin_workspace_ids()
  to authenticated;

-- leads
drop policy "leads_select_member" on public.leads;
drop policy "leads_insert_member" on public.leads;
drop policy "leads_update_member" on public.leads;
drop policy "leads_delete_member" on public.leads;

create policy "leads_select_member" on public.leads
  for select to authenticated
  using (workspace_id in (select private.current_user_workspace_ids()));

create policy "leads_insert_member" on public.leads
  for insert to authenticated
  with check (workspace_id in (select private.current_user_workspace_ids()));

create policy "leads_update_member" on public.leads
  for update to authenticated
  using (workspace_id in (select private.current_user_workspace_ids()))
  with check (workspace_id in (select private.current_user_workspace_ids()));

create policy "leads_delete_member" on public.leads
  for delete to authenticated
  using (workspace_id in (select private.current_user_workspace_ids()));

-- deals
drop policy "deals_select_member" on public.deals;
drop policy "deals_insert_member" on public.deals;
drop policy "deals_update_member" on public.deals;
drop policy "deals_delete_member" on public.deals;

create policy "deals_select_member" on public.deals
  for select to authenticated
  using (workspace_id in (select private.current_user_workspace_ids()));

create policy "deals_insert_member" on public.deals
  for insert to authenticated
  with check (workspace_id in (select private.current_user_workspace_ids()));

create policy "deals_update_member" on public.deals
  for update to authenticated
  using (workspace_id in (select private.current_user_workspace_ids()))
  with check (workspace_id in (select private.current_user_workspace_ids()));

create policy "deals_delete_member" on public.deals
  for delete to authenticated
  using (workspace_id in (select private.current_user_workspace_ids()));

-- activities
drop policy "activities_select_member" on public.activities;
drop policy "activities_insert_member_as_self" on public.activities;
drop policy "activities_update_author" on public.activities;
drop policy "activities_delete_author_or_admin" on public.activities;

create policy "activities_select_member" on public.activities
  for select to authenticated
  using (workspace_id in (select private.current_user_workspace_ids()));

create policy "activities_insert_member_as_self" on public.activities
  for insert to authenticated
  with check (
    workspace_id in (select private.current_user_workspace_ids())
    and author_id = (select auth.uid())
  );

create policy "activities_update_author" on public.activities
  for update to authenticated
  using (
    workspace_id in (select private.current_user_workspace_ids())
    and author_id = (select auth.uid())
  )
  with check (
    workspace_id in (select private.current_user_workspace_ids())
    and author_id = (select auth.uid())
  );

create policy "activities_delete_author_or_admin" on public.activities
  for delete to authenticated
  using (
    workspace_id in (select private.current_user_workspace_ids())
    and (
      author_id = (select auth.uid())
      or workspace_id in (select private.current_user_admin_workspace_ids())
    )
  );

-- -----------------------------------------------------------------------------
-- Busca de leads tolerante a acento e caixa ("joao" encontra "João")
-- `unaccent` é STABLE (depende do dicionário); o wrapper fixa o dicionário e
-- pode ser IMMUTABLE, requisito de coluna gerada e índice.
-- -----------------------------------------------------------------------------
create extension if not exists unaccent with schema extensions;
create extension if not exists pg_trgm with schema extensions;

create function private.normalize_search(value text)
returns text
language sql
immutable
parallel safe
set search_path = ''
as $$
  select lower(extensions.unaccent('extensions.unaccent'::regdictionary, coalesce(value, '')));
$$;

revoke all on function private.normalize_search(text) from public, anon;
grant execute on function private.normalize_search(text) to authenticated;

alter table public.leads
  add column search_text text
  generated always as (
    private.normalize_search(name) || ' ' ||
    private.normalize_search(email) || ' ' ||
    private.normalize_search(company)
  ) stored;

create index leads_search_text_trgm_idx
  on public.leads using gin (search_text extensions.gin_trgm_ops);
