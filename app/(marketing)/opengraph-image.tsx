import { ImageResponse } from "next/og"

import { pipelineStages } from "@/lib/config/pipeline"
import { siteConfig } from "@/lib/config/site"

export const alt = `${siteConfig.name} — ${siteConfig.tagline}`
export const size = { width: 1200, height: 630 }
export const contentType = "image/png"

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 72,
          background: "#FFFFFF",
          color: "#0F172A",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <div
            style={{
              width: 56,
              height: 56,
              borderRadius: 12,
              background: "#4F46E5",
              color: "#FFFFFF",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 32,
              fontWeight: 700,
            }}
          >
            N
          </div>
          <div style={{ fontSize: 36, fontWeight: 700 }}>{siteConfig.name}</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          <div style={{ fontSize: 68, fontWeight: 700, lineHeight: 1.1, maxWidth: 900 }}>
            Organize suas vendas sem complicação
          </div>
          <div style={{ fontSize: 30, color: "#64748B" }}>{siteConfig.tagline}</div>
        </div>
        <div style={{ display: "flex", gap: 12 }}>
          {pipelineStages.map((stage) => (
            <div
              key={stage.key}
              style={{ flex: 1, height: 12, borderRadius: 6, background: stage.color }}
            />
          ))}
        </div>
      </div>
    ),
    size,
  )
}
