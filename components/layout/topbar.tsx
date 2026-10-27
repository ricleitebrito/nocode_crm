"use client"

import { Menu, PanelLeftClose, PanelLeftOpen } from "lucide-react"
import { usePathname } from "next/navigation"

import { Button } from "@/components/ui/button"

import { getCurrentSegment, navItems } from "./nav-items"
import { ThemeToggle } from "./theme-toggle"

type TopbarProps = {
  workspaceName: string
  collapsed: boolean
  onToggleCollapsed: () => void
  onOpenMobileMenu: () => void
}

export function Topbar({
  workspaceName,
  collapsed,
  onToggleCollapsed,
  onOpenMobileMenu,
}: TopbarProps) {
  const pathname = usePathname()
  const segment = getCurrentSegment(pathname)
  const section = navItems.find((item) => item.segment === segment)

  return (
    <header className="sticky top-0 z-30 flex h-14 shrink-0 items-center gap-2 border-b bg-background/95 px-4 backdrop-blur supports-[backdrop-filter]:bg-background/80 md:px-6">
      <Button
        variant="ghost"
        size="icon"
        className="-ml-2 md:hidden"
        onClick={onOpenMobileMenu}
        aria-label="Abrir menu"
      >
        <Menu />
      </Button>
      <Button
        variant="ghost"
        size="icon"
        className="-ml-2 hidden md:inline-flex"
        onClick={onToggleCollapsed}
        aria-label={collapsed ? "Expandir menu lateral" : "Recolher menu lateral"}
        aria-expanded={!collapsed}
      >
        {collapsed ? <PanelLeftOpen /> : <PanelLeftClose />}
      </Button>

      <nav aria-label="Trilha de navegação" className="min-w-0 flex-1">
        <ol className="flex items-center gap-1.5 text-sm">
          <li className="hidden truncate text-muted-foreground sm:block">{workspaceName}</li>
          {section && (
            <>
              <li className="hidden text-muted-foreground sm:block" aria-hidden>
                /
              </li>
              <li className="truncate font-medium" aria-current="page">
                {section.label}
              </li>
            </>
          )}
        </ol>
      </nav>

      <ThemeToggle />
    </header>
  )
}
