import Link from "next/link"

import { LeadRowActions } from "@/components/leads/lead-row-actions"
import { LeadStatusBadge } from "@/components/leads/lead-status-badge"
import { UserAvatar } from "@/components/shared/user-avatar"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { formatDate } from "@/lib/utils"
import type { LeadWithOwner, MemberWithProfile } from "@/types/domain"

type LeadsTableProps = {
  workspaceSlug: string
  leads: LeadWithOwner[]
  members: MemberWithProfile[]
}

export function LeadsTable({ workspaceSlug, leads, members }: LeadsTableProps) {
  return (
    <div className="rounded-lg border shadow-sm">
      <Table>
        <TableHeader>
          <TableRow className="hover:bg-transparent">
            <TableHead>Nome</TableHead>
            <TableHead className="hidden md:table-cell">Empresa</TableHead>
            <TableHead className="hidden xl:table-cell">Telefone</TableHead>
            <TableHead>Status</TableHead>
            <TableHead className="hidden lg:table-cell">Responsável</TableHead>
            <TableHead className="hidden sm:table-cell">Criado em</TableHead>
            <TableHead className="w-12">
              <span className="sr-only">Ações</span>
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {leads.map((lead) => (
            <TableRow key={lead.id}>
              <TableCell className="max-w-[8.5rem] sm:max-w-[16rem]">
                <Link
                  href={`/${workspaceSlug}/leads/${lead.id}`}
                  className="block truncate rounded-sm font-medium hover:text-primary hover:underline focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                >
                  {lead.name}
                </Link>
                <span className="block truncate text-xs text-muted-foreground">
                  {lead.email ?? "Sem e-mail"}
                </span>
              </TableCell>
              <TableCell className="hidden max-w-[14rem] md:table-cell">
                <span className="block truncate">{lead.company ?? "—"}</span>
                {lead.job_title && (
                  <span className="block truncate text-xs text-muted-foreground">
                    {lead.job_title}
                  </span>
                )}
              </TableCell>
              <TableCell className="hidden whitespace-nowrap tabular-nums xl:table-cell">
                {lead.phone ?? "—"}
              </TableCell>
              <TableCell>
                <LeadStatusBadge status={lead.status} />
              </TableCell>
              <TableCell className="hidden lg:table-cell">
                {lead.owner ? (
                  <span className="flex items-center gap-2">
                    <UserAvatar user={lead.owner} />
                    <span className="truncate">{lead.owner.full_name}</span>
                  </span>
                ) : (
                  <span className="text-muted-foreground">Sem responsável</span>
                )}
              </TableCell>
              <TableCell className="hidden whitespace-nowrap tabular-nums text-muted-foreground sm:table-cell">
                {formatDate(lead.created_at)}
              </TableCell>
              <TableCell>
                <LeadRowActions workspaceSlug={workspaceSlug} lead={lead} members={members} />
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}
