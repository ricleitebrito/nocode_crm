"use client"

import { useSortable } from "@dnd-kit/sortable"
import { CSS } from "@dnd-kit/utilities"
import { CalendarClock, MoreHorizontal, Pencil, Trash2, UserRound } from "lucide-react"
import { forwardRef } from "react"

import { UserAvatar } from "@/components/shared/user-avatar"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { getDealDueStatus, type DealDueStatus } from "@/lib/config/pipeline"
import { cn, formatCurrency, formatDateKey } from "@/lib/utils"
import type { DealWithRelations } from "@/types/domain"

const dueLabels: Partial<Record<DealDueStatus, string>> = {
  overdue: "Atrasado",
  today: "Vence hoje",
}

type DealCardProps = React.HTMLAttributes<HTMLDivElement> & {
  deal: DealWithRelations
  /** `yyyy-MM-dd` de hoje em São Paulo (vem do servidor para evitar divergência na hidratação). */
  todayKey: string
  /** Card flutuante do `DragOverlay`. */
  overlay?: boolean
  /** Card original enquanto o overlay é arrastado (fica como "fantasma"). */
  placeholder?: boolean
  menu?: React.ReactNode
}

/** Conteúdo visual do card de negócio (usado na coluna e no `DragOverlay`). */
export const DealCard = forwardRef<HTMLDivElement, DealCardProps>(function DealCard(
  { deal, todayKey, overlay, placeholder, menu, className, ...props },
  ref,
) {
  const dueStatus = getDealDueStatus(deal.due_date, deal.stage, todayKey)
  const highlightDue = dueStatus === "overdue" || dueStatus === "today" || dueStatus === "soon"
  const dueLabel = dueLabels[dueStatus]

  return (
    <div
      ref={ref}
      className={cn(
        "group relative space-y-2 rounded-lg border bg-card p-3 text-left text-card-foreground shadow-sm outline-none transition-shadow focus-visible:ring-2 focus-visible:ring-ring",
        !overlay && "cursor-grab hover:border-primary/40 active:cursor-grabbing",
        overlay && "cursor-grabbing shadow-md ring-1 ring-primary/30",
        placeholder && "opacity-40",
        className,
      )}
      {...props}
    >
      <div className="flex items-start gap-2">
        <p className="min-w-0 flex-1 break-words text-sm font-medium leading-snug">{deal.title}</p>
        {menu}
      </div>
      <p className="text-sm font-semibold tabular-nums">{formatCurrency(deal.value_cents)}</p>
      {deal.lead && (
        <p className="truncate text-xs text-muted-foreground">
          {deal.lead.name}
          {deal.lead.company && ` · ${deal.lead.company}`}
        </p>
      )}
      <div className="flex items-center justify-between gap-2 pt-1">
        {deal.due_date ? (
          <span
            className={cn(
              "inline-flex items-center gap-1 rounded-full text-xs tabular-nums",
              highlightDue
                ? "bg-warning/15 px-2 py-0.5 font-medium text-amber-700 dark:text-warning"
                : "text-muted-foreground",
            )}
          >
            <CalendarClock className="size-3.5" aria-hidden />
            <span className="sr-only">Prazo: </span>
            {formatDateKey(deal.due_date)}
            {dueLabel && <span>· {dueLabel}</span>}
          </span>
        ) : (
          <span className="text-xs text-muted-foreground">Sem prazo</span>
        )}
        {deal.owner ? (
          <span title={deal.owner.full_name} className="shrink-0">
            <UserAvatar user={deal.owner} />
            <span className="sr-only">Responsável: {deal.owner.full_name}</span>
          </span>
        ) : (
          <span
            title="Sem responsável"
            className="flex size-6 shrink-0 items-center justify-center rounded-full border border-dashed text-muted-foreground"
          >
            <UserRound className="size-3.5" aria-hidden />
            <span className="sr-only">Sem responsável</span>
          </span>
        )}
      </div>
    </div>
  )
})

/** Rótulo acessível completo (o `aria-label` substitui o conteúdo do card para leitores de tela). */
function describeDeal(deal: DealWithRelations, todayKey: string): string {
  const parts = [deal.title, formatCurrency(deal.value_cents)]
  if (deal.lead) parts.push(`lead ${deal.lead.name}`)
  if (deal.due_date) {
    const label = dueLabels[getDealDueStatus(deal.due_date, deal.stage, todayKey)]
    parts.push(`prazo ${formatDateKey(deal.due_date)}${label ? ` (${label.toLowerCase()})` : ""}`)
  }
  parts.push(deal.owner ? `responsável ${deal.owner.full_name}` : "sem responsável")
  return parts.join(", ")
}

type SortableDealCardProps = {
  deal: DealWithRelations
  todayKey: string
  onOpen: (deal: DealWithRelations) => void
  onEdit: (deal: DealWithRelations) => void
  onDelete: (deal: DealWithRelations) => void
}

/** Card arrastável: ponteiro (após 5px) ou teclado (Espaço/Enter). Clique abre a edição. */
export function SortableDealCard({
  deal,
  todayKey,
  onOpen,
  onEdit,
  onDelete,
}: SortableDealCardProps) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: deal.id,
    data: { type: "deal", stage: deal.stage },
  })

  return (
    <DealCard
      ref={setNodeRef}
      deal={deal}
      todayKey={todayKey}
      placeholder={isDragging}
      style={{ transform: CSS.Translate.toString(transform), transition }}
      {...attributes}
      {...listeners}
      aria-roledescription="negócio arrastável"
      aria-label={describeDeal(deal, todayKey)}
      onClick={() => onOpen(deal)}
      menu={
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              className="-mr-1 -mt-1 size-7 shrink-0 text-muted-foreground"
              aria-label={`Ações de ${deal.title}`}
              // Não iniciar arraste nem abrir a edição ao usar o menu.
              onPointerDown={(e) => e.stopPropagation()}
              onKeyDown={(e) => e.stopPropagation()}
              onClick={(e) => e.stopPropagation()}
            >
              <MoreHorizontal />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" onClick={(e) => e.stopPropagation()}>
            <DropdownMenuItem onSelect={() => onEdit(deal)}>
              <Pencil />
              Editar
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              onSelect={() => onDelete(deal)}
              className="text-destructive focus:bg-destructive/10 focus:text-destructive"
            >
              <Trash2 />
              Excluir
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      }
    />
  )
}
