import { CalendarDays, Mail, Phone, StickyNote, type LucideIcon } from "lucide-react"

import type { ActivityType } from "@/types/domain"

export type ActivityTypeConfig = {
  key: ActivityType
  label: string
  icon: LucideIcon
}

/** Tipos de atividade (CLAUDE.md §6). Ordem = ordem de exibição no formulário. */
export const activityTypes: readonly ActivityTypeConfig[] = [
  { key: "call", label: "Ligação", icon: Phone },
  { key: "email", label: "E-mail", icon: Mail },
  { key: "meeting", label: "Reunião", icon: CalendarDays },
  { key: "note", label: "Nota", icon: StickyNote },
]

export const ACTIVITY_TYPE_KEYS = activityTypes.map((t) => t.key) as [
  ActivityType,
  ...ActivityType[],
]

export function getActivityType(key: ActivityType): ActivityTypeConfig {
  const type = activityTypes.find((t) => t.key === key)
  if (!type) throw new Error(`Tipo de atividade desconhecido: ${key}`)
  return type
}
