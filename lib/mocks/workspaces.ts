import { sharedMock } from "@/lib/mocks/store"
import type { Workspace, WorkspaceMember } from "@/types/domain"

export const mockWorkspaces = sharedMock<Workspace[]>("workspaces", () => [
  {
    id: "79a948e2-6369-4d74-ae16-39c70687458c",
    name: "Acme Vendas",
    slug: "acme-vendas",
    plan: "pro",
    stripe_customer_id: "cus_mock_acme",
    stripe_subscription_id: "sub_mock_acme",
    subscription_status: "active",
    created_at: "2026-01-15T12:00:00.000Z",
  },
  {
    id: "b76f3ef2-d030-40bc-abe1-4def474513dc",
    name: "Studio Criativo",
    slug: "studio-criativo",
    plan: "free",
    stripe_customer_id: null,
    stripe_subscription_id: null,
    subscription_status: null,
    created_at: "2026-03-02T12:00:00.000Z",
  },
  {
    id: "144ccb58-25d6-47b4-aeb0-bf6ea760a714",
    name: "Consultoria Pereira",
    slug: "consultoria-pereira",
    plan: "free",
    stripe_customer_id: null,
    stripe_subscription_id: null,
    subscription_status: null,
    created_at: "2026-06-20T12:00:00.000Z",
  },
  {
    // Workspace do qual o usuário mockado ainda não é membro (alvo dos convites).
    id: "f81d2eba-153f-4a82-a57d-267af39314f1",
    name: "Loja Horizonte",
    slug: "loja-horizonte",
    plan: "free",
    stripe_customer_id: null,
    stripe_subscription_id: null,
    subscription_status: null,
    created_at: "2026-08-10T12:00:00.000Z",
  },
])

export const mockWorkspaceMembers = sharedMock<WorkspaceMember[]>("workspaceMembers", () => [
  {
    workspace_id: "79a948e2-6369-4d74-ae16-39c70687458c",
    user_id: "6bec5fb2-eded-4140-a6bd-aae18987c671",
    role: "admin",
    created_at: "2026-01-15T12:00:00.000Z",
  },
  {
    workspace_id: "79a948e2-6369-4d74-ae16-39c70687458c",
    user_id: "d2a4d628-76eb-40f6-ae99-a2e24a4d559b",
    role: "member",
    created_at: "2026-01-20T12:00:00.000Z",
  },
  {
    workspace_id: "79a948e2-6369-4d74-ae16-39c70687458c",
    user_id: "4159cf4f-2851-4d35-ad89-e3a899a92015",
    role: "member",
    created_at: "2026-02-01T12:00:00.000Z",
  },
  {
    workspace_id: "b76f3ef2-d030-40bc-abe1-4def474513dc",
    user_id: "6bec5fb2-eded-4140-a6bd-aae18987c671",
    role: "member",
    created_at: "2026-03-02T12:00:00.000Z",
  },
  {
    workspace_id: "b76f3ef2-d030-40bc-abe1-4def474513dc",
    user_id: "d2a4d628-76eb-40f6-ae99-a2e24a4d559b",
    role: "admin",
    created_at: "2026-03-02T12:00:00.000Z",
  },
  {
    workspace_id: "144ccb58-25d6-47b4-aeb0-bf6ea760a714",
    user_id: "6bec5fb2-eded-4140-a6bd-aae18987c671",
    role: "admin",
    created_at: "2026-06-20T12:00:00.000Z",
  },
  {
    workspace_id: "f81d2eba-153f-4a82-a57d-267af39314f1",
    user_id: "4159cf4f-2851-4d35-ad89-e3a899a92015",
    role: "admin",
    created_at: "2026-08-10T12:00:00.000Z",
  },
])
