import { ChevronLeft, ChevronRight } from "lucide-react"
import Link from "next/link"

import { Button } from "@/components/ui/button"

type LeadsPaginationProps = {
  page: number
  pageCount: number
  pageSize: number
  total: number
  /** Monta o href de uma página preservando os filtros atuais. */
  hrefForPage: (page: number) => string
}

export function LeadsPagination({
  page,
  pageCount,
  pageSize,
  total,
  hrefForPage,
}: LeadsPaginationProps) {
  const first = (page - 1) * pageSize + 1
  const last = Math.min(page * pageSize, total)

  return (
    <nav
      aria-label="Paginação de leads"
      className="flex flex-col items-center justify-between gap-3 text-sm text-muted-foreground sm:flex-row"
    >
      <p className="tabular-nums">
        Mostrando {first}–{last} de {total} {total === 1 ? "lead" : "leads"}
      </p>
      {pageCount > 1 && (
        <div className="flex items-center gap-2">
          <PageLink href={page > 1 ? hrefForPage(page - 1) : null} label="Página anterior">
            <ChevronLeft />
            Anterior
          </PageLink>
          <span className="tabular-nums" aria-current="page">
            Página {page} de {pageCount}
          </span>
          <PageLink href={page < pageCount ? hrefForPage(page + 1) : null} label="Próxima página">
            Próxima
            <ChevronRight />
          </PageLink>
        </div>
      )}
    </nav>
  )
}

function PageLink({
  href,
  label,
  children,
}: {
  href: string | null
  label: string
  children: React.ReactNode
}) {
  if (!href) {
    return (
      <Button variant="outline" size="sm" disabled aria-label={label}>
        {children}
      </Button>
    )
  }
  return (
    <Button asChild variant="outline" size="sm">
      <Link href={href} aria-label={label} scroll={false}>
        {children}
      </Link>
    </Button>
  )
}
