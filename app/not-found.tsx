import { SearchX } from "lucide-react"
import Link from "next/link"

import { EmptyState } from "@/components/shared/empty-state"
import { Button } from "@/components/ui/button"

export default function NotFound() {
  return (
    <main className="flex min-h-screen items-center justify-center p-6">
      <EmptyState
        headingLevel="h1"
        icon={SearchX}
        title="Página não encontrada"
        description="O endereço que você acessou não existe ou você não tem acesso a ele."
        action={
          <Button asChild>
            <Link href="/">Voltar ao início</Link>
          </Button>
        }
        className="w-full max-w-md"
      />
    </main>
  )
}
