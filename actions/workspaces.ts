"use server"

import type { PostgrestError } from "@supabase/supabase-js"
import { revalidatePath } from "next/cache"

import { requireWorkspace } from "@/lib/actions/workspace-context"
import { getCurrentUser } from "@/lib/data/users"
import { createClient } from "@/lib/supabase/server"
import { createWorkspaceSchema, updateWorkspaceSchema } from "@/lib/validations/workspace"
import { toFieldErrors } from "@/lib/validations/utils"
import type { ActionResult } from "@/types/actions"

const INVALID_INPUT = "Revise os campos destacados."

const SLUG_TAKEN = {
  ok: false as const,
  error: "Este endereço já está em uso.",
  fieldErrors: { slug: "Este endereço já está em uso. Escolha outro." },
}

/** Traduz erros do Postgres na gravação do workspace. */
function workspaceWriteError(error: PostgrestError): ActionResult<never> {
  // 23505 = unique_violation (slug é único entre todos os workspaces, inclusive os de outros times).
  if (error.code === "23505") return SLUG_TAKEN
  return { ok: false, error: "Não foi possível salvar o workspace. Tente novamente." }
}

/** Cria um workspace no plano Free; o criador vira admin (trigger no banco). */
export async function createWorkspace(input: unknown): Promise<ActionResult<{ slug: string }>> {
  const parsed = createWorkspaceSchema.safeParse(input)
  if (!parsed.success) {
    return { ok: false, error: INVALID_INPUT, fieldErrors: toFieldErrors(parsed.error) }
  }

  await getCurrentUser()
  const { data, error } = await createClient()
    .from("workspaces")
    .insert({ name: parsed.data.name, slug: parsed.data.slug })
    .select("slug")
    .single()
  if (error) return workspaceWriteError(error)

  revalidatePath("/", "layout")
  return { ok: true, data: { slug: data.slug } }
}

/** Atualiza nome e endereço do workspace (somente admin). Retorna o slug final. */
export async function updateWorkspace(
  workspaceSlug: string,
  input: unknown,
): Promise<ActionResult<{ slug: string }>> {
  const ctx = await requireWorkspace(workspaceSlug, { admin: true })
  if (!ctx.ok) return ctx
  const { workspace } = ctx

  const parsed = updateWorkspaceSchema.safeParse(input)
  if (!parsed.success) {
    return { ok: false, error: INVALID_INPUT, fieldErrors: toFieldErrors(parsed.error) }
  }

  const { data, error } = await createClient()
    .from("workspaces")
    .update({ name: parsed.data.name, slug: parsed.data.slug })
    .eq("id", workspace.id)
    .select("slug")
    .maybeSingle()
  if (error) return workspaceWriteError(error)
  if (!data) return { ok: false, error: "Workspace não encontrado." }

  // Sidebar, switcher e breadcrumbs de todas as telas usam o nome/slug.
  revalidatePath("/", "layout")
  return { ok: true, data: { slug: data.slug } }
}
