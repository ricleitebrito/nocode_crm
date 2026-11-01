import { CircleCheck, Clock, LinkIcon, UserPlus } from "lucide-react"
import type { Metadata } from "next"
import Link from "next/link"

import { AuthCard } from "@/components/auth/auth-card"
import { AuthLink } from "@/components/auth/auth-link"
import { AcceptInvitationButton } from "@/components/invitations/accept-invitation-button"
import { Button } from "@/components/ui/button"
import { authPath } from "@/lib/auth-paths"
import { getInvitationByToken } from "@/lib/data/invitations"
import { getCurrentUser } from "@/lib/data/users"
import { getWorkspaceBySlug } from "@/lib/data/workspaces"
import { formatDate } from "@/lib/utils"
import type { MemberRole } from "@/types/domain"

export const metadata: Metadata = { title: "Convite" }

const roleLabel: Record<MemberRole, string> = {
  admin: "administrador",
  member: "membro",
}

export default async function InvitePage({ params }: { params: { token: string } }) {
  const [invitation, user] = await Promise.all([
    getInvitationByToken(params.token),
    getCurrentUser(),
  ])

  if (!invitation) {
    return (
      <AuthCard
        icon={LinkIcon}
        iconClassName="bg-destructive/10 text-destructive"
        title="Convite inválido"
        description="Este link de convite não existe ou foi cancelado. Confira o endereço ou peça um novo convite ao administrador do workspace."
      >
        <Button asChild variant="outline" className="w-full">
          <Link href="/login">Ir para o login</Link>
        </Button>
      </AuthCard>
    )
  }

  const workspaceName = (
    <strong className="font-medium text-foreground">{invitation.workspace.name}</strong>
  )

  if (invitation.status === "expired") {
    return (
      <AuthCard
        icon={Clock}
        iconClassName="bg-warning/15 text-warning"
        title="Convite expirado"
        description={
          <>
            O convite para {workspaceName} expirou em {formatDate(invitation.expires_at)}. Peça ao
            administrador do workspace para enviar um novo.
          </>
        }
      >
        <Button asChild variant="outline" className="w-full">
          <Link href="/login">Ir para o login</Link>
        </Button>
      </AuthCard>
    )
  }

  if (invitation.status === "accepted") {
    const isMember = (await getWorkspaceBySlug(user.id, invitation.workspace.slug)) !== null
    return (
      <AuthCard
        icon={CircleCheck}
        iconClassName="bg-success/15 text-success"
        title="Convite já aceito"
        description={
          <>
            Este convite já foi usado
            {invitation.accepted_at ? ` em ${formatDate(invitation.accepted_at)}` : ""}.
            {isMember ? <> Você já faz parte de {workspaceName}.</> : null}
          </>
        }
      >
        <Button asChild className="w-full">
          <Link href={isMember ? `/${invitation.workspace.slug}/dashboard` : "/login"}>
            {isMember ? "Acessar workspace" : "Ir para o login"}
          </Link>
        </Button>
      </AuthCard>
    )
  }

  const invitePath = `/invite/${encodeURIComponent(invitation.token)}`
  const isInvitedUser = invitation.email === user.email
  const switchAccountHref = authPath("/login", { next: invitePath, email: invitation.email })

  return (
    <AuthCard
      icon={UserPlus}
      title="Você foi convidado"
      description={
        <>
          Entre no workspace {workspaceName} como {roleLabel[invitation.role]} e comece a colaborar
          com o time.
        </>
      }
      footer={
        <p>
          Ainda não tem conta?{" "}
          <AuthLink href={authPath("/signup", { next: invitePath, email: invitation.email })}>
            Criar conta
          </AuthLink>
        </p>
      }
    >
      <div className="space-y-4">
        <dl className="space-y-2 rounded-lg border bg-muted/60 p-4 text-sm">
          <div className="flex justify-between gap-4">
            <dt className="text-muted-foreground">Convite para</dt>
            <dd className="truncate font-medium">{invitation.email}</dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-muted-foreground">Válido até</dt>
            <dd className="font-medium tabular-nums">{formatDate(invitation.expires_at)}</dd>
          </div>
        </dl>

        {isInvitedUser ? (
          <>
            <AcceptInvitationButton token={invitation.token} />
            <p className="text-center text-xs text-muted-foreground">
              Conectado como {user.email}. <AuthLink href={switchAccountHref}>Não é você?</AuthLink>
            </p>
          </>
        ) : (
          <>
            <p role="alert" className="text-sm text-muted-foreground">
              Você está conectado como <strong className="text-foreground">{user.email}</strong>,
              mas este convite foi enviado para outro e-mail.
            </p>
            <Button asChild className="w-full">
              <Link href={switchAccountHref}>Entrar com {invitation.email}</Link>
            </Button>
          </>
        )}
      </div>
    </AuthCard>
  )
}
