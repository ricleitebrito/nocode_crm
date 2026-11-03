"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { UserPlus } from "lucide-react"
import { useEffect, useState } from "react"
import { useForm } from "react-hook-form"
import { toast } from "sonner"

import { inviteMember } from "@/actions/members"
import { SubmitButton } from "@/components/shared/submit-button"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { INVITATION_TTL_DAYS, roleDescriptions, roleLabels } from "@/lib/config/roles"
import { applyActionError, NETWORK_ERROR_MESSAGE } from "@/lib/forms"
import {
  inviteMemberSchema,
  MEMBER_ROLE_KEYS,
  type InviteMemberInput,
} from "@/lib/validations/member"

const emptyValues: InviteMemberInput = { email: "", role: "member" }

type InviteMemberButtonProps = {
  workspaceSlug: string
  /** Sem vaga no plano: o botão fica desabilitado (o servidor também bloqueia). */
  disabled?: boolean
}

export function InviteMemberButton({ workspaceSlug, disabled }: InviteMemberButtonProps) {
  const [open, setOpen] = useState(false)
  const form = useForm<InviteMemberInput>({
    resolver: zodResolver(inviteMemberSchema),
    defaultValues: emptyValues,
  })

  useEffect(() => {
    if (open) form.reset(emptyValues)
  }, [open, form])

  async function onSubmit(values: InviteMemberInput) {
    try {
      const result = await inviteMember(workspaceSlug, values)
      if (!result.ok) return applyActionError(form, result)
      const email = values.email.trim().toLowerCase()
      if (result.data.emailSent) {
        toast.success(`Convite enviado para ${email}.`, {
          description: "A pessoa recebe um e-mail com o link para entrar no workspace.",
        })
      } else {
        toast.warning(`Convite criado para ${email}, mas o e-mail não foi enviado.`, {
          description: "Copie o link na lista de convites pendentes e envie por outro canal.",
        })
      }
      setOpen(false)
    } catch {
      toast.error(NETWORK_ERROR_MESSAGE)
    }
  }

  const pending = form.formState.isSubmitting

  return (
    <>
      <Button onClick={() => setOpen(true)} disabled={disabled}>
        <UserPlus />
        Convidar colaborador
      </Button>
      <Dialog open={open} onOpenChange={(next) => !pending && setOpen(next)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Convidar colaborador</DialogTitle>
            <DialogDescription>
              A pessoa recebe um link para entrar no workspace. O convite vale por{" "}
              {INVITATION_TTL_DAYS} dias.
            </DialogDescription>
          </DialogHeader>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4" noValidate>
              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>E-mail</FormLabel>
                    <FormControl>
                      <Input
                        type="email"
                        autoComplete="off"
                        placeholder="nome@empresa.com.br"
                        autoFocus
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="role"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Papel</FormLabel>
                    <Select value={field.value} onValueChange={field.onChange}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {MEMBER_ROLE_KEYS.map((role) => (
                          <SelectItem key={role} value={role}>
                            {roleLabels[role]}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormDescription>{roleDescriptions[field.value]}</FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <DialogFooter>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setOpen(false)}
                  disabled={pending}
                >
                  Cancelar
                </Button>
                <SubmitButton pending={pending} pendingLabel="Enviando…">
                  Enviar convite
                </SubmitButton>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </>
  )
}
