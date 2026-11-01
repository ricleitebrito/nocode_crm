import { z } from "zod"

import { nextPathSchema } from "@/lib/validations/auth"

/** Primeiro valor de um search param (o Next entrega `string | string[]`). */
export function firstParam(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value
}

/** `?next=` seguro (apenas caminhos internos); inválido vira `undefined`. */
export function parseNextParam(value: string | string[] | undefined): string | undefined {
  const parsed = nextPathSchema.safeParse(firstParam(value))
  return parsed.success ? parsed.data : undefined
}

/** `?email=` válido; inválido vira `undefined`. */
export function parseEmailParam(value: string | string[] | undefined): string | undefined {
  const parsed = z.string().trim().email().safeParse(firstParam(value))
  return parsed.success ? parsed.data : undefined
}

export type SearchParams = Record<string, string | string[] | undefined>
