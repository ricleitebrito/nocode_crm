import { sharedMock } from "@/lib/mocks/store"
import type { Workspace, WorkspaceMember } from "@/types/domain"

export const mockWorkspaces = sharedMock<Workspace[]>("workspaces", () => [
  {
    id: "ws-1",
    name: "Acme Vendas",
    slug: "acme-vendas",
    plan: "pro",
    stripe_customer_id: "cus_mock_acme",
    stripe_subscription_id: "sub_mock_acme",
    subscription_status: "active",
    created_at: "2026-01-15T12:00:00.000Z",
  },
  {
    id: "ws-2",
    name: "Studio Criativo",
    slug: "studio-criativo",
    plan: "free",
    stripe_customer_id: null,
    stripe_subscription_id: null,
    subscription_status: null,
    created_at: "2026-03-02T12:00:00.000Z",
  },
  {
    id: "ws-3",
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
    id: "ws-4",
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
    workspace_id: "ws-1",
    user_id: "user-1",
    role: "admin",
    created_at: "2026-01-15T12:00:00.000Z",
  },
  {
    workspace_id: "ws-1",
    user_id: "user-2",
    role: "member",
    created_at: "2026-01-20T12:00:00.000Z",
  },
  {
    workspace_id: "ws-1",
    user_id: "user-3",
    role: "member",
    created_at: "2026-02-01T12:00:00.000Z",
  },
  {
    workspace_id: "ws-2",
    user_id: "user-1",
    role: "member",
    created_at: "2026-03-02T12:00:00.000Z",
  },
  {
    workspace_id: "ws-2",
    user_id: "user-2",
    role: "admin",
    created_at: "2026-03-02T12:00:00.000Z",
  },
  {
    workspace_id: "ws-3",
    user_id: "user-1",
    role: "admin",
    created_at: "2026-06-20T12:00:00.000Z",
  },
  {
    workspace_id: "ws-4",
    user_id: "user-3",
    role: "admin",
    created_at: "2026-08-10T12:00:00.000Z",
  },
])
