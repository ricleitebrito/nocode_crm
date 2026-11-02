"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { useRouter } from "next/navigation"
import { useTransition } from "react"
import { useForm } from "react-hook-form"
import { toast } from "sonner"

import { updateWorkspace } from "@/actions/workspaces"
import { SubmitButton } from "@/components/shared/submit-button"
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
import { siteConfig } from "@/lib/config/site"
import { applyActionError, NETWORK_ERROR_MESSAGE } from "@/lib/forms"
import {
  updateWorkspaceSchema,
  WORKSPACE_SLUG_MAX_LENGTH,
  type UpdateWorkspaceInput,
} from "@/lib/validations/workspace"

const appHost = new URL(siteConfig.url).host

type WorkspaceSettingsFormProps = {
  workspace: { name: string; slug: string }
  canEdit: boolean
}

export function WorkspaceSettingsForm({ workspace, canEdit }: WorkspaceSettingsFormProps) {
  const router = useRouter()
  const [isNavigating, startTransition] = useTransition()
  const form = useForm<UpdateWorkspaceInput>({
    resolver: zodResolver(updateWorkspaceSchema),
    defaultValues: { name: workspace.name, slug: workspace.slug },
  })

  async function onSubmit(values: UpdateWorkspaceInput) {
    try {
      const result = await updateWorkspace(workspace.slug, values)
      if (!result.ok) return applyActionError(form, result)
      toast.success("Workspace atualizado.")
      if (result.data.slug !== workspace.slug) {
        startTransition(() => router.replace(`/${result.data.slug}/settings`))
      } else {
        form.reset(values)
      }
    } catch {
      toast.error(NETWORK_ERROR_MESSAGE)
    }
  }

  const pending = form.formState.isSubmitting || isNavigating
  const slugChanged = form.watch("slug") !== workspace.slug

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4" noValidate>
        <fieldset disabled={!canEdit || pending} className="space-y-4">
          <FormField
            control={form.control}
            name="name"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Nome do workspace</FormLabel>
                <FormControl>
                  <Input autoComplete="organization" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="slug"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Endereço</FormLabel>
                <div className="flex rounded-md shadow-sm focus-within:ring-1 focus-within:ring-ring">
                  <span className="flex select-none items-center rounded-l-md border border-r-0 border-input bg-muted px-3 text-sm text-muted-foreground">
                    {appHost}/
                  </span>
                  <FormControl>
                    <Input
                      className="rounded-l-none shadow-none focus-visible:ring-0"
                      autoCapitalize="none"
                      autoCorrect="off"
                      spellCheck={false}
                      maxLength={WORKSPACE_SLUG_MAX_LENGTH}
                      {...field}
                      onChange={(event) => field.onChange(event.target.value.toLowerCase())}
                    />
                  </FormControl>
                </div>
                <FormDescription>
                  {slugChanged
                    ? "Atenção: links antigos para este workspace deixarão de funcionar."
                    : "Letras minúsculas, números e hífens."}
                </FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />
        </fieldset>
        {canEdit && (
          <div className="flex justify-end">
            <SubmitButton
              pending={pending}
              pendingLabel="Salvando…"
              disabled={!form.formState.isDirty}
            >
              Salvar alterações
            </SubmitButton>
          </div>
        )}
      </form>
    </Form>
  )
}
