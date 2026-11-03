-- =============================================================================
-- NoCode CRM — M15: entrada em workspace só por convite
-- Antes, um admin podia inserir qualquer user_id em workspace_members pela
-- Data API, sem convite — e, por passar a "dividir workspace" com a pessoa,
-- ler o perfil dela (nome e e-mail). Os dois caminhos legítimos não precisam
-- dessa permissão:
--   • criar workspace: trigger private.handle_new_workspace (security definer);
--   • aceitar convite: Server Action com service role, que valida token,
--     validade e o e-mail do usuário logado (actions/invitations.ts).
-- =============================================================================

drop policy "workspace_members_insert_admin" on public.workspace_members;
revoke insert on public.workspace_members from authenticated;
