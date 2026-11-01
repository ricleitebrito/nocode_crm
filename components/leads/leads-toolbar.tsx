"use client"

import { Loader2, X } from "lucide-react"
import { usePathname, useRouter, useSearchParams } from "next/navigation"
import { useEffect, useRef, useState, useTransition } from "react"

import { SearchInput } from "@/components/shared/search-input"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { leadStatuses } from "@/lib/config/lead-status"
import { NO_OWNER_FILTER, type LeadFilters } from "@/lib/validations/lead"
import type { MemberWithProfile } from "@/types/domain"

const ALL = "all"
const FILTER_KEYS = ["q", "status", "owner", "from", "to"] as const
const SEARCH_DEBOUNCE_MS = 300

type LeadsToolbarProps = {
  members: MemberWithProfile[]
  /** Filtros já validados no servidor: valores inválidos da URL nunca chegam aos campos. */
  filters: LeadFilters
}

export function LeadsToolbar({ members, filters }: LeadsToolbarProps) {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const [isPending, startTransition] = useTransition()

  const urlQuery = filters.q ?? ""
  const [query, setQuery] = useState(urlQuery)
  const debounceRef = useRef<ReturnType<typeof setTimeout>>()

  // Mantém o campo em sincronia quando a URL muda por fora (voltar/avançar, "Limpar filtros").
  useEffect(() => setQuery(urlQuery), [urlQuery])
  useEffect(() => () => clearTimeout(debounceRef.current), [])

  /** Atualiza filtros na URL; qualquer mudança volta para a página 1. */
  function updateParams(changes: Record<string, string | null>) {
    const params = new URLSearchParams(searchParams.toString())
    for (const [key, value] of Object.entries(changes)) {
      if (value) params.set(key, value)
      else params.delete(key)
    }
    params.delete("page")
    const query = params.toString()
    startTransition(() =>
      router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false }),
    )
  }

  function handleSearchChange(value: string) {
    setQuery(value)
    clearTimeout(debounceRef.current)
    debounceRef.current = setTimeout(
      () => updateParams({ q: value.trim() || null }),
      SEARCH_DEBOUNCE_MS,
    )
  }

  const status = filters.status ?? ALL
  const owner =
    filters.owner &&
    (filters.owner === NO_OWNER_FILTER || members.some((m) => m.id === filters.owner))
      ? filters.owner
      : ALL
  const from = filters.from ?? ""
  const to = filters.to ?? ""
  const hasFilters = FILTER_KEYS.some((key) => searchParams.has(key))

  return (
    <div
      className="flex flex-col gap-3 lg:flex-row lg:flex-wrap lg:items-end"
      aria-busy={isPending}
    >
      <SearchInput
        value={query}
        onChange={(e) => handleSearchChange(e.target.value)}
        placeholder="Buscar nome, e-mail ou empresa"
        aria-label="Buscar leads por nome, e-mail ou empresa"
        className="sm:w-full lg:w-80"
      />

      <div className="grid grid-cols-2 gap-3 sm:flex sm:flex-wrap sm:items-end">
        <Select
          value={status}
          onValueChange={(v) => updateParams({ status: v === ALL ? null : v })}
        >
          <SelectTrigger className="sm:w-40" aria-label="Filtrar por status">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL}>Todos os status</SelectItem>
            <SelectSeparator />
            {leadStatuses.map((s) => (
              <SelectItem key={s.key} value={s.key}>
                {s.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select value={owner} onValueChange={(v) => updateParams({ owner: v === ALL ? null : v })}>
          <SelectTrigger className="sm:w-48" aria-label="Filtrar por responsável">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL}>Todos os responsáveis</SelectItem>
            <SelectItem value={NO_OWNER_FILTER}>Sem responsável</SelectItem>
            <SelectSeparator />
            {members.map((m) => (
              <SelectItem key={m.id} value={m.id}>
                {m.full_name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <div className="space-y-1">
          <Label htmlFor="leads-from" className="text-xs text-muted-foreground">
            Criado de
          </Label>
          <Input
            id="leads-from"
            type="date"
            value={from}
            max={to || undefined}
            onChange={(e) => updateParams({ from: e.target.value || null })}
            className="sm:w-40"
          />
        </div>
        <div className="space-y-1">
          <Label htmlFor="leads-to" className="text-xs text-muted-foreground">
            até
          </Label>
          <Input
            id="leads-to"
            type="date"
            value={to}
            min={from || undefined}
            onChange={(e) => updateParams({ to: e.target.value || null })}
            className="sm:w-40"
          />
        </div>
      </div>

      <div className="flex items-center gap-2 empty:hidden lg:h-9">
        {hasFilters && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              clearTimeout(debounceRef.current)
              setQuery("")
              updateParams(Object.fromEntries(FILTER_KEYS.map((key) => [key, null])))
            }}
          >
            <X />
            Limpar filtros
          </Button>
        )}
        {isPending && (
          <Loader2
            className="size-4 animate-spin text-muted-foreground"
            aria-label="Atualizando lista"
          />
        )}
      </div>
    </div>
  )
}
