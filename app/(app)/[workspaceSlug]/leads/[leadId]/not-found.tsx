import { UserX } from "lucide-react"
import Link from "next/link"

import { EmptyState } from "@/components/shared/empty-state"
import { Button } from "@/components/ui/button"

export default function LeadNotFound() {
  return (
    <EmptyState
      headingLevel="h1"
      icon={UserX}
      title="Lead não encontrado"
      description="Este lead não existe, foi excluído ou pertence a outro workspace."
      action={
        <Button asChild variant="outline">
          <Link href="../leads">Voltar para leads</Link>
        </Button>
      }
    />
  )
}
