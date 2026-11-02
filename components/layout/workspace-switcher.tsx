"use client"

import { Check, ChevronsUpDown, Plus } from "lucide-react"
import { usePathname, useRouter } from "next/navigation"
import { toast } from "sonner"

import { Badge } from "@/components/ui/badge"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { plans } from "@/lib/config/plans"
import { cn } from "@/lib/utils"
import type { WorkspaceWithRole } from "@/types/domain"

import { getCurrentSegment } from "./nav-items"

type WorkspaceSwitcherProps = {
  current: WorkspaceWithRole
  workspaces: WorkspaceWithRole[]
  collapsed?: boolean
}

function WorkspaceMark({ name, className }: { name: string; className?: string }) {
  return (
    <span
      className={cn(
        "flex size-8 shrink-0 items-center justify-center rounded-md bg-primary text-sm font-semibold text-primary-foreground",
        className,
      )}
      aria-hidden
    >
      {name.charAt(0).toUpperCase()}
    </span>
  )
}

export function WorkspaceSwitcher({
  current,
  workspaces,
  collapsed = false,
}: WorkspaceSwitcherProps) {
  const router = useRouter()
  const pathname = usePathname()

  function handleSelect(slug: string) {
    if (slug === current.slug) return
    // Mantém a seção atual (ex.: Leads), mas não o detalhe (ex.: /leads/123).
    router.push(`/${slug}/${getCurrentSegment(pathname) ?? "dashboard"}`)
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        className={cn(
          "group flex w-full items-center gap-2 rounded-md p-1.5 text-left outline-none transition-colors hover:bg-sidebar-accent focus-visible:ring-2 focus-visible:ring-sidebar-ring data-[state=open]:bg-sidebar-accent",
          collapsed && "justify-center",
        )}
        aria-label={`Workspace atual: ${current.name}. Trocar workspace`}
      >
        <WorkspaceMark name={current.name} />
        {!collapsed && (
          <>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-sm font-semibold text-foreground">
                {current.name}
              </span>
              <span className="block truncate text-xs text-muted-foreground group-hover:text-sidebar-accent-foreground group-data-[state=open]:text-sidebar-accent-foreground">
                Plano {plans[current.plan].name}
              </span>
            </span>
            <ChevronsUpDown
              className="size-4 shrink-0 text-muted-foreground group-hover:text-sidebar-accent-foreground group-data-[state=open]:text-sidebar-accent-foreground"
              aria-hidden
            />
          </>
        )}
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" side={collapsed ? "right" : "bottom"} className="w-64">
        <DropdownMenuLabel className="text-xs font-normal text-muted-foreground">
          Workspaces
        </DropdownMenuLabel>
        {workspaces.map((ws) => (
          <DropdownMenuItem key={ws.id} onSelect={() => handleSelect(ws.slug)} className="gap-2">
            <WorkspaceMark name={ws.name} className="size-6 text-xs" />
            <span className="min-w-0 flex-1 truncate">{ws.name}</span>
            <Badge variant={ws.plan === "pro" ? "default" : "secondary"} className="rounded-full">
              {plans[ws.plan].name}
            </Badge>
            <Check
              className={cn("size-4", ws.id === current.id ? "opacity-100" : "opacity-0")}
              aria-hidden
            />
          </DropdownMenuItem>
        ))}
        <DropdownMenuSeparator />
        <DropdownMenuItem
          className="gap-2"
          onSelect={() =>
            toast.info("A criação de workspace chega junto com as telas de cadastro.")
          }
        >
          <span className="flex size-6 items-center justify-center rounded-md border border-dashed">
            <Plus className="size-4" aria-hidden />
          </span>
          Criar workspace
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
