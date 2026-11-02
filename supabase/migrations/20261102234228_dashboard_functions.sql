-- =============================================================================
-- NoCode CRM — M14: métricas do dashboard calculadas no banco
-- SECURITY INVOKER: rodam com as permissões de quem chama, então o RLS de
-- leads/deals vale — fora do workspace, as contagens simplesmente dão zero.
-- Etapas fechadas ('won', 'lost') espelham `isClosed` em lib/config/pipeline.ts.
-- =============================================================================

create function public.get_dashboard_metrics(p_workspace_id uuid)
returns table (
  total_leads bigint,
  open_deals bigint,
  pipeline_value_cents bigint,
  won_deals bigint,
  lost_deals bigint,
  -- ganhos ÷ (ganhos + perdidos), 0–1; null quando nenhum negócio foi fechado.
  conversion_rate numeric
)
language sql
stable
security invoker
set search_path = ''
as $$
  with deal_totals as (
    select
      count(*) filter (where d.stage not in ('won', 'lost')) as open_deals,
      coalesce(sum(d.value_cents) filter (where d.stage not in ('won', 'lost')), 0)::bigint
        as pipeline_value_cents,
      count(*) filter (where d.stage = 'won') as won_deals,
      count(*) filter (where d.stage = 'lost') as lost_deals
    from public.deals d
    where d.workspace_id = p_workspace_id
  )
  select
    (select count(*) from public.leads l where l.workspace_id = p_workspace_id),
    t.open_deals,
    t.pipeline_value_cents,
    t.won_deals,
    t.lost_deals,
    round(t.won_deals::numeric / nullif(t.won_deals + t.lost_deals, 0), 4)
  from deal_totals t;
$$;

-- Quantidade e valor por etapa, na ordem do enum (= ordem do pipeline), incluindo vazias.
create function public.get_deal_funnel(p_workspace_id uuid)
returns table (
  stage public.deal_stage,
  deal_count bigint,
  value_cents bigint
)
language sql
stable
security invoker
set search_path = ''
as $$
  select
    s.stage,
    count(d.id),
    coalesce(sum(d.value_cents), 0)::bigint
  from unnest(enum_range(null::public.deal_stage)) with ordinality as s (stage, ord)
  left join public.deals d
    on d.workspace_id = p_workspace_id and d.stage = s.stage
  group by s.stage, s.ord
  order by s.ord;
$$;

revoke all on function
  public.get_dashboard_metrics(uuid),
  public.get_deal_funnel(uuid)
  from public, anon;
grant execute on function
  public.get_dashboard_metrics(uuid),
  public.get_deal_funnel(uuid)
  to authenticated;
