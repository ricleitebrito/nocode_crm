"use client"

import { useEffect, useState } from "react"

import { Sheet, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet"
import { cn } from "@/lib/utils"
import type { CurrentUser, WorkspaceWithRole } from "@/types/domain"

import { SIDEBAR_COLLAPSED_COOKIE } from "./constants"
import { SidebarContent } from "./sidebar"
import { Topbar } from "./topbar"

type AppShellProps = {
  workspace: WorkspaceWithRole
  workspaces: WorkspaceWithRole[]
  user: CurrentUser
  defaultCollapsed: boolean
  children: React.ReactNode
}

export function AppShell({
  workspace,
  workspaces,
  user,
  defaultCollapsed,
  children,
}: AppShellProps) {
  const [collapsed, setCollapsed] = useState(defaultCollapsed)
  const [mobileOpen, setMobileOpen] = useState(false)

  // Fecha o drawer se a tela crescer até o breakpoint `md` (ex.: girar o tablet).
  useEffect(() => {
    const media = window.matchMedia("(min-width: 768px)")
    const handleChange = (e: MediaQueryListEvent) => e.matches && setMobileOpen(false)
    media.addEventListener("change", handleChange)
    return () => media.removeEventListener("change", handleChange)
  }, [])

  function toggleCollapsed() {
    const next = !collapsed
    setCollapsed(next)
    // Cookie lido no servidor para renderizar já no estado certo (sem "pulo").
    document.cookie = `${SIDEBAR_COLLAPSED_COOKIE}=${next}; path=/; max-age=31536000; samesite=lax`
  }

  return (
    <div className="flex min-h-screen">
      <aside
        className={cn(
          "sticky top-0 hidden h-screen shrink-0 border-r border-sidebar-border transition-[width] duration-200 md:block",
          collapsed ? "w-16" : "w-60",
        )}
      >
        <SidebarContent
          workspace={workspace}
          workspaces={workspaces}
          user={user}
          collapsed={collapsed}
        />
      </aside>

      <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
        <SheetContent side="left" className="w-72 p-0 sm:max-w-72">
          <SheetTitle className="sr-only">Menu</SheetTitle>
          <SheetDescription className="sr-only">Navegação do workspace</SheetDescription>
          <SidebarContent
            workspace={workspace}
            workspaces={workspaces}
            user={user}
            onNavigate={() => setMobileOpen(false)}
            inDrawer
          />
        </SheetContent>
      </Sheet>

      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar
          workspaceName={workspace.name}
          collapsed={collapsed}
          onToggleCollapsed={toggleCollapsed}
          onOpenMobileMenu={() => setMobileOpen(true)}
        />
        <main className="flex-1 p-4 md:p-6">{children}</main>
      </div>
    </div>
  )
}
