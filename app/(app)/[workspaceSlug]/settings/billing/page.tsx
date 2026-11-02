import { Check } from "lucide-react"
import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { Suspense } from "react"

import { CheckoutStatusToast } from "@/components/billing/checkout-status-toast"
import { LimitBanner } from "@/components/billing/limit-banner"
import { ManageSubscriptionButton, UpgradeButton } from "@/components/billing/plan-actions"
import { UsageMeter } from "@/components/billing/usage-meter"
import { AdminOnlyNotice } from "@/components/settings/admin-only-notice"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { plans, type Plan } from "@/lib/config/plans"
import { subscriptionStatusLabels } from "@/lib/config/subscription"
import { getWorkspaceUsage } from "@/lib/data/billing"
import { getCurrentUser } from "@/lib/data/users"
import { getWorkspaceBySlug } from "@/lib/data/workspaces"
import { cn, formatCurrency } from "@/lib/utils"

export const metadata: Metadata = { title: "Plano e uso" }

function PlanPrice({ plan }: { plan: Plan }) {
  if (plan.priceCents === 0) return <span className="text-2xl font-semibold">Grátis</span>
  return (
    <span>
      <span className="text-2xl font-semibold tabular-nums">{formatCurrency(plan.priceCents)}</span>
      <span className="text-sm text-muted-foreground">/mês</span>
    </span>
  )
}

export default async function BillingPage({ params }: { params: { workspaceSlug: string } }) {
  const user = await getCurrentUser()
  const workspace = await getWorkspaceBySlug(user.id, params.workspaceSlug)
  if (!workspace) notFound()

  const usage = await getWorkspaceUsage(workspace.id)
  const isAdmin = workspace.role === "admin"
  const plan = plans[workspace.plan]
  const seatsUsed = usage.members + usage.pendingInvitations
  const isPro = workspace.plan === "pro"

  return (
    <div className="max-w-4xl space-y-6">
      <Suspense>
        <CheckoutStatusToast />
      </Suspense>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="shadow-sm">
          <CardHeader>
            <CardDescription>Plano atual</CardDescription>
            <CardTitle className="flex flex-wrap items-center gap-2 text-2xl">
              {plan.name}
              {workspace.subscription_status && (
                <Badge
                  variant={workspace.subscription_status === "active" ? "default" : "secondary"}
                  className="rounded-full"
                >
                  Assinatura {subscriptionStatusLabels[workspace.subscription_status].toLowerCase()}
                </Badge>
              )}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-1">
              <PlanPrice plan={plan} />
              <p className="text-sm text-muted-foreground">{plan.description}</p>
            </div>
            {isAdmin ? (
              <div className="flex flex-wrap gap-2">
                {isPro ? (
                  <ManageSubscriptionButton workspaceSlug={workspace.slug} />
                ) : (
                  <UpgradeButton workspaceSlug={workspace.slug} />
                )}
              </div>
            ) : (
              <AdminOnlyNotice>Apenas administradores podem alterar o plano.</AdminOnlyNotice>
            )}
          </CardContent>
        </Card>

        <Card className="shadow-sm">
          <CardHeader>
            <CardTitle className="text-lg">Uso do workspace</CardTitle>
            <CardDescription>Comparado aos limites do plano {plan.name}.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-5">
            <UsageMeter
              label="Colaboradores"
              used={seatsUsed}
              limit={plan.limits.members}
              hint={
                usage.pendingInvitations > 0
                  ? `${usage.members} ${usage.members === 1 ? "membro" : "membros"} + ${usage.pendingInvitations} ${usage.pendingInvitations === 1 ? "convite pendente" : "convites pendentes"}`
                  : undefined
              }
            />
            <UsageMeter label="Leads" used={usage.leads} limit={plan.limits.leads} />
          </CardContent>
        </Card>
      </div>

      <div className="space-y-3">
        <LimitBanner
          resource="members"
          used={seatsUsed}
          limit={plan.limits.members}
          planName={plan.name}
          workspaceSlug={workspace.slug}
          isAdmin={isAdmin}
          hideAction
        />
        <LimitBanner
          resource="leads"
          used={usage.leads}
          limit={plan.limits.leads}
          planName={plan.name}
          workspaceSlug={workspace.slug}
          isAdmin={isAdmin}
          hideAction
        />
      </div>

      <section aria-labelledby="compare-plans" className="space-y-3">
        <h2 id="compare-plans" className="text-lg font-semibold">
          Compare os planos
        </h2>
        <div className="grid gap-3 sm:grid-cols-2">
          {Object.values(plans).map((option) => {
            const current = option.id === workspace.plan
            return (
              <Card
                key={option.id}
                className={cn("shadow-sm", current && "border-primary ring-1 ring-primary")}
              >
                <CardHeader className="pb-3">
                  <CardTitle className="flex items-center justify-between gap-2 text-base">
                    {option.name}
                    {current && (
                      <Badge variant="secondary" className="rounded-full">
                        Plano atual
                      </Badge>
                    )}
                  </CardTitle>
                  <PlanPrice plan={option} />
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2">
                    {option.features.map((feature) => (
                      <li key={feature} className="flex items-center gap-2 text-sm">
                        <Check className="size-4 shrink-0 text-success" aria-hidden />
                        {feature}
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            )
          })}
        </div>
      </section>
    </div>
  )
}
