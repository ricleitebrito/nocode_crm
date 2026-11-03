import "server-only"

import { render } from "@react-email/components"
import type { ReactElement } from "react"
import { Resend } from "resend"

import { getServerEnv } from "@/lib/env.server"

let client: Resend | null = null

function getResend(): Resend {
  client ??= new Resend(getServerEnv("RESEND_API_KEY"))
  return client
}

export type SendEmailResult = { ok: true; id: string } | { ok: false; reason: string }

/**
 * Envia um e-mail a partir de um template React Email (HTML + versão em texto).
 * Nunca lança: falha de envio não deve desfazer a operação que a originou
 * (ex.: o convite continua válido e o link pode ser copiado na tela).
 */
export async function sendEmail({
  to,
  subject,
  react,
}: {
  to: string
  subject: string
  react: ReactElement
}): Promise<SendEmailResult> {
  try {
    const [html, text] = await Promise.all([render(react), render(react, { plainText: true })])
    const { data, error } = await getResend().emails.send({
      from: getServerEnv("RESEND_FROM_EMAIL"),
      to,
      subject,
      html,
      text,
    })
    if (error || !data) {
      console.error("[resend]", error?.name, error?.message)
      return { ok: false, reason: error?.message ?? "Resposta vazia do Resend." }
    }
    // Só o id (sem destinatário): permite localizar o envio no painel do Resend.
    console.info("[resend] enviado", data.id)
    return { ok: true, id: data.id }
  } catch (error) {
    console.error("[resend]", error)
    return { ok: false, reason: error instanceof Error ? error.message : String(error) }
  }
}
