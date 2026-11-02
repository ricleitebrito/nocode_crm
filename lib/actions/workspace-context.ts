import "server-only"

import { z } from "zod"

import { getCurrentUser } from "@/lib/data/users"
import { getWorkspaceBySlug } from "@/lib/data/workspaces"
import type { CurrentUser, WorkspaceWithRole } from "@/types/domain"

export const idSchema = z.string().trim().min(1).max(200)

export const ADMIN_ONLY_MESSAGE = "Apenas administradores podem fazer isso."

export type WorkspaceContext =
  { ok: true; user: CurrentUser; workspace: WorkspaceWithRole } | { ok: false; error: string }

/**
 * Resolve o workspace pelo slug para o usuário atual; com `admin: true`, exige papel admin.
 * Na Fase 2 a mesma regra também é garantida por RLS.
 */
export async function requireWorkspace(
  workspaceSlug: unknown,
  { admin = false }: { admin?: boolean } = {},
): Promise<WorkspaceContext> {
  const slug = idSchema.safeParse(workspaceSlug)
  if (!slug.success) return { ok: false, error: "Workspace inválido." }
  const user = await getCurrentUser()
  const workspace = await getWorkspaceBySlug(user.id, slug.data)
  if (!workspace) return { ok: false, error: "Você não tem acesso a este workspace." }
  if (admin && workspace.role !== "admin") return { ok: false, error: ADMIN_ONLY_MESSAGE }
  return { ok: true, user, workspace }
}
