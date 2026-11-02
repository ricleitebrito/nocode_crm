import { sharedMock } from "@/lib/mocks/store"
import type { Invitation } from "@/types/domain"

const DAY_MS = 24 * 60 * 60 * 1000

/**
 * Convites mockados. Tokens legíveis para facilitar o teste manual de cada estado:
 * `/invite/convite-valido`, `/invite/convite-expirado` e `/invite/convite-aceito`.
 */
export const mockInvitations = sharedMock<Invitation[]>("invitations", () => [
  {
    id: "inv-1",
    workspace_id: "f81d2eba-153f-4a82-a57d-267af39314f1",
    email: "ana.souza@exemplo.com.br",
    role: "member",
    token: "convite-valido",
    // Relativo a "agora" para nunca expirar durante o desenvolvimento.
    expires_at: new Date(Date.now() + 7 * DAY_MS).toISOString(),
    accepted_at: null,
    created_at: new Date().toISOString(),
  },
  {
    id: "inv-2",
    workspace_id: "f81d2eba-153f-4a82-a57d-267af39314f1",
    email: "ana.souza@exemplo.com.br",
    role: "admin",
    token: "convite-expirado",
    expires_at: "2026-08-17T12:00:00.000Z",
    accepted_at: null,
    created_at: "2026-08-10T12:00:00.000Z",
  },
  {
    id: "inv-3",
    workspace_id: "79a948e2-6369-4d74-ae16-39c70687458c",
    email: "ana.souza@exemplo.com.br",
    role: "admin",
    token: "convite-aceito",
    expires_at: "2026-01-22T12:00:00.000Z",
    accepted_at: "2026-01-15T12:00:00.000Z",
    created_at: "2026-01-15T11:00:00.000Z",
  },
])
