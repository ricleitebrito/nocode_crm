import "server-only"

import { mockCurrentUser } from "@/lib/mocks/users"
import type { CurrentUser } from "@/types/domain"

/** Usuário autenticado. Fase 1: mock; Fase 2: Supabase Auth. */
export async function getCurrentUser(): Promise<CurrentUser> {
  return mockCurrentUser
}
