"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"

import { cn } from "@/lib/utils"

const items = [
  { label: "Geral", path: "" },
  { label: "Membros", path: "/members" },
  { label: "Plano e uso", path: "/billing" },
] as const

export function SettingsNav({ workspaceSlug }: { workspaceSlug: string }) {
  const pathname = usePathname()
  const base = `/${workspaceSlug}/settings`

  return (
    <nav
      aria-label="Seções de configurações"
      className="-mx-4 overflow-x-auto px-4 md:mx-0 md:px-0"
    >
      <ul className="flex min-w-max gap-1 border-b">
        {items.map((item) => {
          const href = `${base}${item.path}`
          const active = pathname === href
          return (
            <li key={item.path}>
              <Link
                href={href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "-mb-px inline-flex h-10 items-center border-b-2 px-3 text-sm font-medium outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring",
                  active
                    ? "border-primary text-foreground"
                    : "border-transparent text-muted-foreground hover:text-foreground",
                )}
              >
                {item.label}
              </Link>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
