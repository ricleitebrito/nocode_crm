"use client"

import {
  closestCorners,
  DndContext,
  DragOverlay,
  KeyboardSensor,
  MouseSensor,
  TouchSensor,
  useSensor,
  useSensors,
  type Announcements,
  type DragEndEvent,
  type DragOverEvent,
  type DragStartEvent,
  type UniqueIdentifier,
} from "@dnd-kit/core"
import { arrayMove, sortableKeyboardCoordinates } from "@dnd-kit/sortable"
import { useRouter } from "next/navigation"
import { useEffect, useId, useRef, useState } from "react"
import { toast } from "sonner"

import { moveDeal } from "@/actions/deals"
import { PipelineColumn } from "@/components/pipeline/column"
import { DealCard } from "@/components/pipeline/deal-card"
import { DealFormDialog } from "@/components/pipeline/deal-form-dialog"
import { DeleteDealDialog } from "@/components/pipeline/delete-deal-dialog"
import { getPipelineStage, pipelineStages, type PipelineStageKey } from "@/lib/config/pipeline"
import { NETWORK_ERROR_MESSAGE } from "@/lib/forms"
import type { DealWithRelations, LeadSummary, MemberWithProfile } from "@/types/domain"

type Columns = Record<PipelineStageKey, DealWithRelations[]>

const stageKeys = new Set<UniqueIdentifier>(pipelineStages.map((s) => s.key))

function isStageKey(id: UniqueIdentifier): id is PipelineStageKey {
  return stageKeys.has(id)
}

/** Agrupa por etapa mantendo a ordem recebida (já ordenada por `position`). */
function groupByStage(deals: DealWithRelations[]): Columns {
  const columns = Object.fromEntries(pipelineStages.map((s) => [s.key, []])) as unknown as Columns
  for (const deal of deals) columns[deal.stage].push(deal)
  return columns
}

type PipelineBoardProps = {
  workspaceSlug: string
  deals: DealWithRelations[]
  leads: LeadSummary[]
  members: MemberWithProfile[]
  currentUserId: string
  todayKey: string
}

export function PipelineBoard({
  workspaceSlug,
  deals,
  leads,
  members,
  currentUserId,
  todayKey,
}: PipelineBoardProps) {
  const router = useRouter()
  const dndContextId = useId()
  const [columns, setColumns] = useState<Columns>(() => groupByStage(deals))
  const [activeId, setActiveId] = useState<UniqueIdentifier | null>(null)
  /** Estado antes do arraste, para cancelar ou desfazer se o servidor recusar. */
  const snapshot = useRef<Columns | null>(null)
  const pendingMoves = useRef(0)
  /** Evita abrir a edição com o "clique" que encerra um arraste. */
  const suppressClickUntil = useRef(0)

  const [editing, setEditing] = useState<DealWithRelations | null>(null)
  const [editOpen, setEditOpen] = useState(false)
  const [deleting, setDeleting] = useState<DealWithRelations | null>(null)
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [createStage, setCreateStage] = useState<PipelineStageKey>("new_lead")
  const [createOpen, setCreateOpen] = useState(false)

  // Dados novos do servidor (criação, edição, outra aba…) substituem o estado local,
  // exceto durante um arraste ou com movimentos ainda não confirmados.
  useEffect(() => {
    if (activeId === null && pendingMoves.current === 0) setColumns(groupByStage(deals))
    // eslint-disable-next-line react-hooks/exhaustive-deps -- só reage a novos dados
  }, [deals])

  const sensors = useSensors(
    // Mouse: arrasta após 5px (clique simples abre a edição).
    useSensor(MouseSensor, { activationConstraint: { distance: 5 } }),
    // Toque: segurar 200ms para arrastar; deslizar direto rola o board.
    useSensor(TouchSensor, { activationConstraint: { delay: 200, tolerance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  )

  function findStage(id: UniqueIdentifier, source: Columns = columns): PipelineStageKey | null {
    if (isStageKey(id)) return id
    for (const stage of pipelineStages) {
      if (source[stage.key].some((d) => d.id === id)) return stage.key
    }
    return null
  }

  function findDeal(id: UniqueIdentifier): DealWithRelations | undefined {
    for (const stage of pipelineStages) {
      const deal = columns[stage.key].find((d) => d.id === id)
      if (deal) return deal
    }
  }

  function handleDragStart({ active }: DragStartEvent) {
    snapshot.current = columns
    setActiveId(active.id)
  }

  /** Ao cruzar para outra coluna, move o card já no estado local (pré-visualização). */
  function handleDragOver({ active, over }: DragOverEvent) {
    if (!over) return
    const from = findStage(active.id)
    const to = findStage(over.id)
    if (!from || !to || from === to) return

    setColumns((prev) => {
      const fromItems = prev[from]
      const toItems = prev[to]
      const moving = fromItems.find((d) => d.id === active.id)
      if (!moving) return prev

      let index = toItems.length
      if (!isStageKey(over.id)) {
        const overIndex = toItems.findIndex((d) => d.id === over.id)
        const translated = active.rect.current.translated
        const isBelow = translated !== null && translated.top > over.rect.top + over.rect.height / 2
        index = overIndex === -1 ? toItems.length : overIndex + (isBelow ? 1 : 0)
      }

      return {
        ...prev,
        [from]: fromItems.filter((d) => d.id !== active.id),
        [to]: [...toItems.slice(0, index), { ...moving, stage: to }, ...toItems.slice(index)],
      }
    })
  }

  function handleDragEnd({ active, over }: DragEndEvent) {
    const before = snapshot.current
    snapshot.current = null
    setActiveId(null)
    suppressClickUntil.current = Date.now() + 250
    if (!before) return

    const stage = over ? findStage(over.id) : null
    const current = findStage(active.id)
    if (!over || !stage || !current) {
      setColumns(before)
      return
    }

    // Reordenação dentro da coluna final.
    let next = columns
    const items = columns[current]
    const oldIndex = items.findIndex((d) => d.id === active.id)
    const newIndex = isStageKey(over.id)
      ? items.length - 1
      : items.findIndex((d) => d.id === over.id)
    if (current === stage && oldIndex !== -1 && newIndex !== -1 && oldIndex !== newIndex) {
      next = { ...columns, [current]: arrayMove(items, oldIndex, newIndex) }
      setColumns(next)
    }

    const finalItems = next[current]
    const finalIndex = finalItems.findIndex((d) => d.id === active.id)
    const originalStage = findStage(active.id, before)
    const originalIndex = originalStage
      ? before[originalStage].findIndex((d) => d.id === active.id)
      : -1
    if (originalStage === current && originalIndex === finalIndex) return

    void persistMove(String(active.id), current, finalItems[finalIndex + 1]?.id ?? null, before)
  }

  function handleDragCancel() {
    if (snapshot.current) setColumns(snapshot.current)
    snapshot.current = null
    setActiveId(null)
  }

  async function persistMove(
    dealId: string,
    stage: PipelineStageKey,
    beforeDealId: string | null,
    rollback: Columns,
  ) {
    pendingMoves.current++
    try {
      const result = await moveDeal(workspaceSlug, { dealId, stage, beforeDealId })
      if (!result.ok) {
        setColumns(rollback)
        toast.error(result.error)
        // O servidor pode ter mudado (ex.: negócio excluído em outra aba): busca o estado atual.
        router.refresh()
      }
    } catch {
      setColumns(rollback)
      toast.error(NETWORK_ERROR_MESSAGE)
    } finally {
      pendingMoves.current--
    }
  }

  function describe(id: UniqueIdentifier | undefined): string {
    if (id === undefined) return "fora das colunas"
    const stage = findStage(id)
    if (!stage) return "fora das colunas"
    const label = getPipelineStage(stage).label
    if (isStageKey(id)) return `coluna ${label}`
    const position = columns[stage].findIndex((d) => d.id === id) + 1
    return `posição ${position} de ${columns[stage].length} na coluna ${label}`
  }

  const titleOf = (id: UniqueIdentifier) => findDeal(id)?.title ?? "negócio"

  const announcements: Announcements = {
    onDragStart: ({ active }) =>
      `Negócio ${titleOf(active.id)} selecionado. Use as setas para mover e Espaço para soltar.`,
    onDragOver: ({ active, over }) => `Negócio ${titleOf(active.id)} em ${describe(over?.id)}.`,
    onDragEnd: ({ active, over }) =>
      over
        ? `Negócio ${titleOf(active.id)} solto em ${describe(over.id)}.`
        : `Negócio ${titleOf(active.id)} solto fora das colunas; movimento cancelado.`,
    onDragCancel: ({ active }) =>
      `Movimento cancelado. Negócio ${titleOf(active.id)} voltou à posição original.`,
  }

  function openEdit(deal: DealWithRelations) {
    setEditing(deal)
    setEditOpen(true)
  }

  const activeDeal = activeId !== null ? findDeal(activeId) : undefined
  const defaultOwnerId = members.some((m) => m.id === currentUserId) ? currentUserId : null

  return (
    <>
      <DndContext
        // Id estável: sem ele o `aria-describedby` gerado difere entre servidor e cliente.
        id={dndContextId}
        sensors={sensors}
        collisionDetection={closestCorners}
        onDragStart={handleDragStart}
        onDragOver={handleDragOver}
        onDragEnd={handleDragEnd}
        onDragCancel={handleDragCancel}
        accessibility={{
          announcements,
          screenReaderInstructions: {
            draggable:
              "Para mover um negócio, pressione Espaço ou Enter. Use as setas para mudar de posição ou de coluna, Espaço ou Enter para soltar e Esc para cancelar.",
          },
        }}
      >
        <div className="relative -mx-4 overflow-x-auto px-4 pb-4 md:-mx-6 md:px-6">
          <div className="flex min-h-[calc(100vh-14rem)] items-stretch gap-3">
            {pipelineStages.map((stage) => (
              <PipelineColumn
                key={stage.key}
                stage={stage}
                deals={columns[stage.key]}
                todayKey={todayKey}
                onCreate={(key) => {
                  setCreateStage(key)
                  setCreateOpen(true)
                }}
                onOpen={(deal) => {
                  if (Date.now() >= suppressClickUntil.current) openEdit(deal)
                }}
                onEdit={openEdit}
                onDelete={(deal) => {
                  setDeleting(deal)
                  setDeleteOpen(true)
                }}
              />
            ))}
          </div>
        </div>
        <DragOverlay>
          {activeDeal ? <DealCard deal={activeDeal} todayKey={todayKey} overlay /> : null}
        </DragOverlay>
      </DndContext>

      <DealFormDialog
        workspaceSlug={workspaceSlug}
        leads={leads}
        members={members}
        defaultStage={createStage}
        defaultOwnerId={defaultOwnerId}
        open={createOpen}
        onOpenChange={setCreateOpen}
      />
      <DealFormDialog
        workspaceSlug={workspaceSlug}
        leads={leads}
        members={members}
        deal={editing}
        open={editOpen}
        onOpenChange={setEditOpen}
      />
      <DeleteDealDialog
        workspaceSlug={workspaceSlug}
        deal={deleting}
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
      />
    </>
  )
}
