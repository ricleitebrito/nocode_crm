import "server-only"

import { cookies } from "next/headers"
import { cache } from "react"

import { LAST_WORKSPACE_COOKIE } from "@/lib/auth-paths"
import { createClient } from "@/lib/supabase/server"
import type { WorkspaceWithRole } from "@/types/domain"

type SupabaseClient = ReturnType<typeof createClient>

const WORKSPACE_COLUMNS =
  "id, name, slug, plan, stripe_customer_id, stripe_subscription_id, subscription_status, created_at"

async function fetchWorkspacesForUser(
  supabase: SupabaseClient,
  userId: string,
): Promise<WorkspaceWithRole[]> {
  const { data, error } = await supabase
    .from("workspace_members")
    .select(`role, workspace:workspaces!inner(${WORKSPACE_COLUMNS})`)
    .eq("user_id", userId)
  if (error) throw new Error("Não foi possível carregar seus workspaces.", { cause: error })

  return data
    .map(({ role, workspace }) => ({ ...workspace, role }))
    .sort((a, b) => a.name.localeCompare(b.name, "pt-BR"))
}

/** Workspaces dos quais o usuário é membro, com o papel dele em cada um (ordem alfabética). */
export const getWorkspacesForUser = cache(async (userId: string): Promise<WorkspaceWithRole[]> =>
  fetchWorkspacesForUser(createClient(), userId),
)

/** Workspace pelo slug, apenas se o usuário for membro; caso contrário `null`. */
export const getWorkspaceBySlug = cache(
  async (userId: string, slug: string): Promise<WorkspaceWithRole | null> => {
    const { data, error } = await createClient()
      .from("workspace_members")
      .select(`role, workspace:workspaces!inner(${WORKSPACE_COLUMNS})`)
      .eq("user_id", userId)
      .eq("workspace.slug", slug)
      .maybeSingle()
    if (error) throw new Error("Não foi possível carregar o workspace.", { cause: error })
    return data ? { ...data.workspace, role: data.role } : null
  },
)

/**
 * Para onde levar o usuário após entrar: último workspace acessado (cookie), senão o
 * primeiro da lista, senão o onboarding. Aceita o client recém-autenticado (login no
 * mesmo request, quando os cookies novos ainda não chegaram ao `cookies()`).
 */
export async function getPostLoginPath(
  userId: string,
  supabase: SupabaseClient = createClient(),
): Promise<string> {
  const workspaces = await fetchWorkspacesForUser(supabase, userId)
  const lastSlug = cookies().get(LAST_WORKSPACE_COOKIE)?.value
  const target = workspaces.find((w) => w.slug === lastSlug) ?? workspaces[0]
  return target ? `/${target.slug}/dashboard` : "/onboarding"
}
