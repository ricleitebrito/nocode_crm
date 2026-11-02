import type { CurrentUser, Profile } from "@/types/domain"

export const mockProfiles: Profile[] = [
  { id: "user-1", full_name: "Ana Souza", avatar_url: null },
  { id: "user-2", full_name: "Bruno Lima", avatar_url: null },
  { id: "user-3", full_name: "Carla Mendes", avatar_url: null },
]

export const mockCurrentUser: CurrentUser = {
  ...mockProfiles[0],
  email: "ana.souza@exemplo.com.br",
}

/** E-mails dos usuários mockados (na Fase 2 vêm de `auth.users`). */
export const mockUserEmails: Record<string, string> = {
  "user-1": "ana.souza@exemplo.com.br",
  "user-2": "bruno.lima@exemplo.com.br",
  "user-3": "carla.mendes@exemplo.com.br",
}
