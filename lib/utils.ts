import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

const currencyFormatter = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
})

/** Formata um valor em centavos como moeda BRL (ex.: 4900 → "R$ 49,00"). */
export function formatCurrency(cents: number): string {
  return currencyFormatter.format(cents / 100)
}

const dateFormatter = new Intl.DateTimeFormat("pt-BR", {
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
  timeZone: "America/Sao_Paulo",
})

/** Formata uma data como dd/MM/yyyy no fuso America/Sao_Paulo. */
export function formatDate(date: Date | string): string {
  return dateFormatter.format(typeof date === "string" ? new Date(date) : date)
}

/** Iniciais de um nome para avatar (ex.: "Ana Souza" → "AS"). */
export function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return "?"
  const first = parts[0][0]
  const last = parts.length > 1 ? parts[parts.length - 1][0] : ""
  return (first + last).toUpperCase()
}

const dateKeyFormatter = new Intl.DateTimeFormat("en-CA", {
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  timeZone: "America/Sao_Paulo",
})

/** Dia civil em São Paulo no formato `yyyy-MM-dd` (para comparar com `<input type="date">`). */
export function toDateKey(date: Date | string): string {
  return dateKeyFormatter.format(typeof date === "string" ? new Date(date) : date)
}

const dateTimeFormatter = new Intl.DateTimeFormat("pt-BR", {
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "America/Sao_Paulo",
})

/** Formata data e hora como `dd/MM/yyyy HH:mm` no fuso America/Sao_Paulo. */
export function formatDateTime(date: Date | string): string {
  return dateTimeFormatter.format(typeof date === "string" ? new Date(date) : date)
}

/** Formata telefone BR com 10/11 dígitos: "11987654321" → "(11) 98765-4321". Outros formatos ficam como estão. */
export function formatPhone(value: string): string {
  const digits = value.replace(/\D/g, "").replace(/^55(?=\d{10,11}$)/, "")
  if (digits.length === 11)
    return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`
  if (digits.length === 10)
    return `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6)}`
  return value.trim()
}
