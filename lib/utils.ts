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

/**
 * Offset fixo de America/Sao_Paulo: o Brasil não adota horário de verão desde 2019.
 * Usado para converter o valor de `<input type="datetime-local">` (sem fuso).
 */
const SAO_PAULO_OFFSET = "-03:00"

const dateTimeLocalFormatter = new Intl.DateTimeFormat("en-CA", {
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
  timeZone: "America/Sao_Paulo",
})

/** Data/hora em São Paulo no formato `yyyy-MM-ddTHH:mm` (valor de `<input type="datetime-local">`). */
export function toDateTimeLocalValue(date: Date | string): string {
  const parts = Object.fromEntries(
    dateTimeLocalFormatter
      .formatToParts(typeof date === "string" ? new Date(date) : date)
      .map((p) => [p.type, p.value]),
  )
  return `${parts.year}-${parts.month}-${parts.day}T${parts.hour}:${parts.minute}`
}

/** Converte `yyyy-MM-ddTHH:mm` (horário de São Paulo) em `Date`. Inválido → `Invalid Date`. */
export function fromDateTimeLocalValue(value: string): Date {
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(value)) return new Date(Number.NaN)
  return new Date(`${value}:00${SAO_PAULO_OFFSET}`)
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

const centsInputFormatter = new Intl.NumberFormat("pt-BR", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
})

/** Centavos como texto de input, sem símbolo (ex.: 123456 → "1.234,56"). */
export function formatCentsInput(cents: number): string {
  return centsInputFormatter.format(cents / 100)
}

/**
 * Converte um valor digitado em reais para centavos. Aceita "1.234,56", "1234,5",
 * "R$ 1.500" e "1500.50". Retorna `null` se não for um número válido.
 */
export function parseCurrencyToCents(input: string): number | null {
  let value = input.replace(/R\$/gi, "").replace(/\s/g, "")
  if (!value || !/^\d[\d.,]*$/.test(value)) return null
  if (value.includes(",")) {
    // Formato brasileiro: ponto é milhar, vírgula é decimal.
    if (value.indexOf(",") !== value.lastIndexOf(",")) return null
    value = value.replace(/\./g, "").replace(",", ".")
  } else if (!/^\d+\.\d{1,2}$/.test(value)) {
    // Sem vírgula: ponto só é decimal com 1–2 casas ("1500.5"); senão é milhar ("1.500").
    value = value.replace(/\./g, "")
  }
  if (!/^\d+(\.\d{1,2})?$/.test(value)) return null
  return Math.round(Number(value) * 100)
}

/** Formata um dia civil `yyyy-MM-dd` como dd/MM/yyyy (sem conversão de fuso). */
export function formatDateKey(dateKey: string): string {
  const [year, month, day] = dateKey.split("-")
  return `${day}/${month}/${year}`
}
