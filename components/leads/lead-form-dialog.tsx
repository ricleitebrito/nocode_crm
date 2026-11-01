"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { useEffect } from "react"
import { useForm } from "react-hook-form"
import { toast } from "sonner"

import { createLead, updateLead } from "@/actions/leads"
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
import { leadStatuses } from "@/lib/config/lead-status"
import { applyActionError, NETWORK_ERROR_MESSAGE } from "@/lib/forms"
import { formatPhone } from "@/lib/utils"
import { leadFormSchema, type LeadFormValues } from "@/lib/validations/lead"
import type { LeadWithOwner, MemberWithProfile } from "@/types/domain"

const NO_OWNER = "none"

type LeadFormDialogProps = {
  workspaceSlug: string
  members: MemberWithProfile[]
  /** Lead a editar; ausente = cadastro. */
  lead?: LeadWithOwner
  /** Responsável sugerido no cadastro (normalmente o usuário atual). */
  defaultOwnerId?: string | null
  open: boolean
  onOpenChange: (open: boolean) => void
}

function toFormValues(lead?: LeadWithOwner, defaultOwnerId?: string | null): LeadFormValues {
  return {
    name: lead?.name ?? "",
    email: lead?.email ?? "",
    phone: lead?.phone ?? "",
    company: lead?.company ?? "",
    jobTitle: lead?.job_title ?? "",
    status: lead?.status ?? "new",
    ownerId: lead ? lead.owner_id : (defaultOwnerId ?? null),
  }
}

export function LeadFormDialog({
  workspaceSlug,
  members,
  lead,
  defaultOwnerId,
  open,
  onOpenChange,
}: LeadFormDialogProps) {
  const isEditing = Boolean(lead)
  const form = useForm<LeadFormValues>({
    resolver: zodResolver(leadFormSchema),
    defaultValues: toFormValues(lead, defaultOwnerId),
  })

  // Reabre sempre com os dados atuais do lead (ou em branco no cadastro).
  useEffect(() => {
    if (open) form.reset(toFormValues(lead, defaultOwnerId))
  }, [open, lead, defaultOwnerId, form])

  async function onSubmit(values: LeadFormValues) {
    try {
      const result = lead
        ? await updateLead(workspaceSlug, lead.id, values)
        : await createLead(workspaceSlug, values)
      if (!result.ok) return applyActionError(form, result)
      toast.success(lead ? "Lead atualizado." : "Lead cadastrado.")
      onOpenChange(false)
    } catch {
      toast.error(NETWORK_ERROR_MESSAGE)
    }
  }

  const pending = form.formState.isSubmitting

  return (
    <Dialog open={open} onOpenChange={(next) => !pending && onOpenChange(next)}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{isEditing ? "Editar lead" : "Novo lead"}</DialogTitle>
          <DialogDescription>
            {isEditing
              ? "Atualize os dados de contato e a situação do lead."
              : "Cadastre um contato para acompanhar a oportunidade."}
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4" noValidate>
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Nome *</FormLabel>
                  <FormControl>
                    <Input autoComplete="off" placeholder="Nome do contato" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className="grid gap-4 sm:grid-cols-2">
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
                        placeholder="contato@empresa.com.br"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="phone"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Telefone</FormLabel>
                    <FormControl>
                      <Input
                        type="tel"
                        inputMode="tel"
                        autoComplete="off"
                        placeholder="(11) 98765-4321"
                        {...field}
                        onBlur={() => {
                          if (field.value) field.onChange(formatPhone(field.value))
                          field.onBlur()
                        }}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <FormField
                control={form.control}
                name="company"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Empresa</FormLabel>
                    <FormControl>
                      <Input autoComplete="off" placeholder="Nome da empresa" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="jobTitle"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Cargo</FormLabel>
                    <FormControl>
                      <Input autoComplete="off" placeholder="Ex.: Gerente de compras" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <FormField
                control={form.control}
                name="status"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Status</FormLabel>
                    <Select value={field.value} onValueChange={field.onChange}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Selecione" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {leadStatuses.map((status) => (
                          <SelectItem key={status.key} value={status.key}>
                            {status.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="ownerId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Responsável</FormLabel>
                    <Select
                      value={field.value ?? NO_OWNER}
                      onValueChange={(value) => field.onChange(value === NO_OWNER ? null : value)}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Selecione" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value={NO_OWNER}>Sem responsável</SelectItem>
                        {members.map((member) => (
                          <SelectItem key={member.id} value={member.id}>
                            {member.full_name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <DialogFooter className="gap-2 pt-2 sm:gap-0">
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
                disabled={pending}
              >
                Cancelar
              </Button>
              <SubmitButton pending={pending} pendingLabel="Salvando…">
                {isEditing ? "Salvar alterações" : "Cadastrar lead"}
              </SubmitButton>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  )
}
