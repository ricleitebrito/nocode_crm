import type { Metadata } from "next"

import { Features } from "@/components/marketing/features"
import { FinalCta } from "@/components/marketing/final-cta"
import { Hero } from "@/components/marketing/hero"
import { Pricing } from "@/components/marketing/pricing"
import { baseOpenGraph, baseTwitter } from "@/lib/config/metadata"
import { siteConfig } from "@/lib/config/site"

const title = `${siteConfig.name} — CRM simples para pequenos times`

export const metadata: Metadata = {
  title: { absolute: title },
  description: siteConfig.description,
  alternates: { canonical: "/" },
  openGraph: { ...baseOpenGraph, title },
  twitter: { ...baseTwitter, title },
}

export default function HomePage() {
  return (
    <>
      <Hero />
      <Features />
      <Pricing />
      <FinalCta />
    </>
  )
}
