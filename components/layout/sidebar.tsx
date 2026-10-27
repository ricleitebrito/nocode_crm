"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"

import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import { cn } from "@/lib/utils"
import type { CurrentUser, WorkspaceWithRole } from "@/types/domain"

import { getCurrentSegment, navItems } from "./nav-items"
import { UserMenu } from "./user-menu"
import { WorkspaceSwitcher } from "./workspace-switcher"

type SidebarContentProps = {
  workspace: WorkspaceWithRole
  workspaces: WorkspaceWithRole[]
  user: CurrentUser
  collapsed?: boolean
  /** Chamado ao clicar num link (fecha o drawer no celular). */
  onNavigate?: () => void
  /** Renderizado dentro do drawer: reserva espaço para o botão de fechar. */
  inDrawer?: boolean
}

/** Conteúdo da sidebar, usado na versão fixa (desktop) e no drawer (celular). */
export function SidebarContent({
  workspace,
  workspaces,
  user,
  collapsed = false,
  onNavigate,
  inDrawer = false,
}: SidebarContentProps) {
  const pathname = usePathname()
  const currentSegment = getCurrentSegment(pathname)

  return (
    <div className="flex h-full flex-col bg-sidebar text-sidebar-foreground">
      <div
        className={cn(
          "flex h-14 items-center border-b border-sidebar-border px-2",
          inDrawer && "pr-12",
        )}
      >
        <WorkspaceSwitcher current={workspace} workspaces={workspaces} collapsed={collapsed} />
      </div>

      <nav aria-label="Navegação principal" className="flex-1 overflow-y-auto p-2">
        <ul className="space-y-1">
          {navItems.map(({ label, segment, icon: Icon }) => {
            const isActive = currentSegment === segment
            const link = (
              <Link
                href={`/${workspace.slug}/${segment}`}
                onClick={onNavigate}
                aria-current={isActive ? "page" : undefined}
                className={cn(
                  "flex h-9 items-center gap-3 rounded-md px-2.5 text-sm font-medium outline-none transition-colors hover:bg-sidebar-accent hover:text-sidebar-accent-foreground focus-visible:ring-2 focus-visible:ring-sidebar-ring",
                  isActive && "bg-sidebar-accent text-sidebar-accent-foreground",
                  collapsed && "justify-center px-0",
                )}
              >
                <Icon className="size-5 shrink-0" aria-hidden />
                {collapsed ? <span className="sr-only">{label}</span> : <span>{label}</span>}
              </Link>
            )

            return (
              <li key={segment}>
                {collapsed ? (
                  <Tooltip>
                    <TooltipTrigger asChild>{link}</TooltipTrigger>
                    <TooltipContent side="right">{label}</TooltipContent>
                  </Tooltip>
                ) : (
                  link
                )}
              </li>
            )
          })}
        </ul>
      </nav>

      <div className="border-t border-sidebar-border p-2">
        <UserMenu user={user} workspaceSlug={workspace.slug} collapsed={collapsed} />
      </div>
    </div>
  )
}
