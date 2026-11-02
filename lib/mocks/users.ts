import type { CurrentUser, Profile } from "@/types/domain"

export const mockProfiles: Profile[] = [
  { id: "6bec5fb2-eded-4140-a6bd-aae18987c671", full_name: "Ana Souza", avatar_url: null },
  { id: "d2a4d628-76eb-40f6-ae99-a2e24a4d559b", full_name: "Bruno Lima", avatar_url: null },
  { id: "4159cf4f-2851-4d35-ad89-e3a899a92015", full_name: "Carla Mendes", avatar_url: null },
]

export const mockCurrentUser: CurrentUser = {
  ...mockProfiles[0],
  email: "ana.souza@exemplo.com.br",
}

/** E-mails dos usuários mockados (na Fase 2 vêm de `auth.users`). */
export const mockUserEmails: Record<string, string> = {
  "6bec5fb2-eded-4140-a6bd-aae18987c671": "ana.souza@exemplo.com.br",
  "d2a4d628-76eb-40f6-ae99-a2e24a4d559b": "bruno.lima@exemplo.com.br",
  "4159cf4f-2851-4d35-ad89-e3a899a92015": "carla.mendes@exemplo.com.br",
}
