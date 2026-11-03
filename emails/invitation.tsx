import {
  Body,
  Button,
  Container,
  Head,
  Heading,
  Hr,
  Html,
  Link,
  Preview,
  Section,
  Text,
} from "@react-email/components"

export type InvitationEmailProps = {
  appName: string
  workspaceName: string
  /** Quem convidou; `null` se o perfil não tiver nome. */
  inviterName: string | null
  roleLabel: string
  inviteUrl: string
  /** Data de expiração já formatada (`dd/MM/yyyy`). */
  expiresOn: string
}

/*
 * E-mails não herdam o CSS do app: cores fixas da paleta (CLAUDE.md §6) e estilos
 * inline, que é o que os clientes de e-mail suportam.
 */
const colors = {
  primary: "#4F46E5",
  foreground: "#0F172A",
  muted: "#64748B",
  border: "#E2E8F0",
  background: "#F8FAFC",
}

export default function InvitationEmail({
  appName,
  workspaceName,
  inviterName,
  roleLabel,
  inviteUrl,
  expiresOn,
}: InvitationEmailProps) {
  const who = inviterName ? `${inviterName} convidou você` : "Você foi convidado"

  return (
    <Html lang="pt-BR">
      <Head />
      <Preview>{`${who} para o workspace ${workspaceName} no ${appName}`}</Preview>
      <Body
        style={{
          backgroundColor: colors.background,
          fontFamily: "Inter, -apple-system, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
          margin: 0,
          padding: "32px 0",
        }}
      >
        <Container
          style={{
            backgroundColor: "#FFFFFF",
            border: `1px solid ${colors.border}`,
            borderRadius: 8,
            margin: "0 auto",
            maxWidth: 480,
            padding: 32,
          }}
        >
          <Text style={{ color: colors.primary, fontSize: 14, fontWeight: 600, margin: 0 }}>
            {appName}
          </Text>
          <Heading
            as="h1"
            style={{
              color: colors.foreground,
              fontSize: 22,
              fontWeight: 600,
              margin: "16px 0 8px",
            }}
          >
            {who} para {workspaceName}
          </Heading>
          <Text style={{ color: colors.foreground, fontSize: 15, lineHeight: "24px", margin: 0 }}>
            Você vai entrar como <strong>{roleLabel}</strong> e poderá acompanhar leads, negócios e
            atividades com o time.
          </Text>

          <Section style={{ margin: "28px 0" }}>
            <Button
              href={inviteUrl}
              style={{
                backgroundColor: colors.primary,
                borderRadius: 8,
                color: "#FFFFFF",
                fontSize: 15,
                fontWeight: 600,
                padding: "12px 20px",
                textDecoration: "none",
              }}
            >
              Aceitar convite
            </Button>
          </Section>

          <Text style={{ color: colors.muted, fontSize: 13, lineHeight: "20px", margin: 0 }}>
            O convite vale até {expiresOn}. Se o botão não funcionar, copie e cole este endereço no
            navegador:
          </Text>
          <Link
            href={inviteUrl}
            style={{ color: colors.primary, fontSize: 13, wordBreak: "break-all" }}
          >
            {inviteUrl}
          </Link>

          <Hr style={{ borderColor: colors.border, margin: "28px 0 16px" }} />
          <Text style={{ color: colors.muted, fontSize: 12, lineHeight: "18px", margin: 0 }}>
            Não esperava este convite? Pode ignorar este e-mail — nada muda sem você aceitar.
          </Text>
        </Container>
      </Body>
    </Html>
  )
}

InvitationEmail.PreviewProps = {
  appName: "NoCode CRM",
  workspaceName: "Acme Vendas",
  inviterName: "Ana Souza",
  roleLabel: "membro",
  inviteUrl: "http://localhost:3000/invite/exemplo",
  expiresOn: "10/11/2026",
} satisfies InvitationEmailProps
