import Link from "next/link"

import { Logo } from "@/components/layout/logo"
import { Button } from "@/components/ui/button"
import { siteConfig } from "@/lib/config/site"

export default function HomePage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-6 p-6 text-center">
      <Logo className="text-lg" />
      <h1 className="max-w-2xl text-4xl font-bold tracking-tight sm:text-5xl">
        Organize suas vendas sem complicação
      </h1>
      <p className="max-w-xl text-base text-muted-foreground">{siteConfig.description}</p>
      {/* Landing completa no M8. */}
      <div className="flex flex-col gap-3 sm:flex-row">
        <Button asChild size="lg">
          <Link href="/signup">Começar grátis</Link>
        </Button>
        <Button asChild size="lg" variant="outline">
          <Link href="/login">Entrar</Link>
        </Button>
      </div>
    </main>
  )
}
