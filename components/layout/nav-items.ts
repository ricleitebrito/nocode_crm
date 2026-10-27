import { KanbanSquare, LayoutDashboard, Settings, Users, type LucideIcon } from "lucide-react"

export type NavItem = {
  label: string
  /** Segmento da rota dentro de `/[workspaceSlug]/`. */
  segment: string
  icon: LucideIcon
}

export const navItems: readonly NavItem[] = [
  { label: "Dashboard", segment: "dashboard", icon: LayoutDashboard },
  { label: "Leads", segment: "leads", icon: Users },
  { label: "Pipeline", segment: "pipeline", icon: KanbanSquare },
  { label: "Configurações", segment: "settings", icon: Settings },
]

/** Segmento atual (ex.: "leads") a partir do pathname `/[slug]/leads/123`. */
export function getCurrentSegment(pathname: string): string | undefined {
  return pathname.split("/").filter(Boolean)[1]
}
