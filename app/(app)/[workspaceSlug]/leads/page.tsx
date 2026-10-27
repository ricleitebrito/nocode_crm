import { Plus, Users } from "lucide-react"
import type { Metadata } from "next"

import { PageHeader } from "@/components/layout/page-header"
import { EmptyState } from "@/components/shared/empty-state"
import { SearchInput } from "@/components/shared/search-input"
import { Button } from "@/components/ui/button"

export const metadata: Metadata = { title: "Leads" }

export default function LeadsPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Leads"
        description="Seus contatos e oportunidades."
        actions={
          <>
            <SearchInput placeholder="Buscar leads..." disabled />
            <Button disabled>
              <Plus />
              Novo lead
            </Button>
          </>
        }
      />
      <EmptyState
        icon={Users}
        title="Nenhum lead ainda"
        description="Cadastre seus primeiros contatos para acompanhar cada oportunidade."
      />
    </div>
  )
}
