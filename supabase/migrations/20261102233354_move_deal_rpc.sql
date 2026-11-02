-- =============================================================================
-- NoCode CRM — M13: mover negócio no Kanban de forma atômica
-- =============================================================================

-- Move `p_deal_id` para `p_stage`, logo acima de `p_before_deal_id` (ou no fim da
-- coluna quando nulo ou quando esse vizinho não está mais na coluna), e renumera
-- as posições 0..n-1 das colunas de origem e destino numa única transação.
--
-- SECURITY INVOKER: roda com as permissões de quem chama, então o RLS de `deals`
-- e os grants por coluna (stage, position) continuam valendo — quem não é membro
-- do workspace simplesmente não encontra o negócio.
create function public.move_deal(
  p_deal_id uuid,
  p_stage public.deal_stage,
  p_before_deal_id uuid default null
)
returns void
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_workspace_id uuid;
  v_from_stage public.deal_stage;
  v_target_index integer;
begin
  select d.workspace_id, d.stage
    into v_workspace_id, v_from_stage
  from public.deals d
  where d.id = p_deal_id;

  if v_workspace_id is null then
    raise exception 'Negócio não encontrado.' using errcode = 'P0002';
  end if;

  -- Serializa movimentos do mesmo workspace: dois arrastes simultâneos não
  -- intercalam a renumeração (a trava é liberada no fim da transação).
  perform pg_advisory_xact_lock(hashtextextended('move_deal:' || v_workspace_id::text, 0));

  -- Releitura após a trava: outro movimento pode ter mudado a etapa do negócio.
  select d.stage into v_from_stage from public.deals d where d.id = p_deal_id;

  -- Índice de destino: posição do vizinho na coluna (sem o próprio negócio).
  select t.idx into v_target_index
  from (
    select d.id, (row_number() over (order by d.position, d.created_at, d.id) - 1)::integer as idx
    from public.deals d
    where d.workspace_id = v_workspace_id and d.stage = p_stage and d.id <> p_deal_id
  ) t
  where t.id = p_before_deal_id;

  if v_target_index is null then
    select count(*)::integer into v_target_index
    from public.deals d
    where d.workspace_id = v_workspace_id and d.stage = p_stage and d.id <> p_deal_id;
  end if;

  -- Coluna de destino: os demais em ordem, abrindo espaço no índice escolhido.
  update public.deals d
  set position = t.idx + (case when t.idx >= v_target_index then 1 else 0 end)
  from (
    select d2.id, (row_number() over (order by d2.position, d2.created_at, d2.id) - 1)::integer as idx
    from public.deals d2
    where d2.workspace_id = v_workspace_id and d2.stage = p_stage and d2.id <> p_deal_id
  ) t
  where d.id = t.id
    and d.position is distinct from t.idx + (case when t.idx >= v_target_index then 1 else 0 end);

  update public.deals d
  set stage = p_stage, position = v_target_index
  where d.id = p_deal_id;

  -- Coluna de origem (se mudou de etapa): fecha o buraco deixado.
  if v_from_stage <> p_stage then
    update public.deals d
    set position = t.idx
    from (
      select d2.id, (row_number() over (order by d2.position, d2.created_at, d2.id) - 1)::integer as idx
      from public.deals d2
      where d2.workspace_id = v_workspace_id and d2.stage = v_from_stage
    ) t
    where d.id = t.id and d.position <> t.idx;
  end if;
end;
$$;

revoke all on function public.move_deal(uuid, public.deal_stage, uuid) from public, anon;
grant execute on function public.move_deal(uuid, public.deal_stage, uuid) to authenticated;
