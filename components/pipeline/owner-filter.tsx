"use client"

import { usePathname, useRouter, useSearchParams } from "next/navigation"
import { useTransition } from "react"

import {
  Select,
  SelectContent,
  SelectItem,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { NO_OWNER_FILTER } from "@/lib/validations/lead"
import { cn } from "@/lib/utils"
import type { MemberWithProfile } from "@/types/domain"

const ALL = "all"

type OwnerFilterProps = {
  members: MemberWithProfile[]
  currentUserId: string
  value?: string
}

/** Filtro por responsável do pipeline, refletido em `?owner=`. */
export function OwnerFilter({ members, currentUserId, value }: OwnerFilterProps) {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const [pending, startTransition] = useTransition()

  function handleChange(next: string) {
    const query = new URLSearchParams(searchParams.toString())
    if (next === ALL) query.delete("owner")
    else query.set("owner", next)
    const search = query.toString()
    startTransition(() =>
      router.replace(search ? `${pathname}?${search}` : pathname, { scroll: false }),
    )
  }

  return (
    <Select value={value ?? ALL} onValueChange={handleChange}>
      <SelectTrigger
        className={cn("sm:w-52", pending && "opacity-70")}
        aria-label="Filtrar por responsável"
        aria-busy={pending}
      >
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value={ALL}>Todos os responsáveis</SelectItem>
        <SelectSeparator />
        {members.map((member) => (
          <SelectItem key={member.id} value={member.id}>
            {member.id === currentUserId ? `${member.full_name} (você)` : member.full_name}
          </SelectItem>
        ))}
        <SelectItem value={NO_OWNER_FILTER}>Sem responsável</SelectItem>
      </SelectContent>
    </Select>
  )
}
