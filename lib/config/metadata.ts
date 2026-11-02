import type { Metadata } from "next"

import { siteConfig } from "@/lib/config/site"

/*
 * O Next substitui `openGraph`/`twitter` inteiros quando uma página os redefine,
 * então as páginas partem destes valores base em vez de repetir os campos.
 */
export const baseOpenGraph = {
  type: "website",
  locale: "pt_BR",
  siteName: siteConfig.name,
  title: siteConfig.name,
  description: siteConfig.description,
  url: "/",
} satisfies Metadata["openGraph"]

export const baseTwitter = {
  card: "summary_large_image",
  title: siteConfig.name,
  description: siteConfig.description,
} satisfies Metadata["twitter"]
