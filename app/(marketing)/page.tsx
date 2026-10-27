import { siteConfig } from "@/lib/config/site"

export default function HomePage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-4 p-6 text-center">
      <h1 className="text-5xl font-bold tracking-tight">{siteConfig.name}</h1>
      <p className="max-w-xl text-base text-muted-foreground">{siteConfig.description}</p>
    </main>
  )
}
