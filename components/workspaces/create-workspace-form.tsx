"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { useRouter } from "next/navigation"
import { useRef, useTransition } from "react"
import { useForm } from "react-hook-form"
import { toast } from "sonner"

import { createWorkspace } from "@/actions/workspaces"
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
  createWorkspaceSchema,
  slugify,
  WORKSPACE_SLUG_MAX_LENGTH,
  type CreateWorkspaceInput,
} from "@/lib/validations/workspace"

const appHost = new URL(siteConfig.url).host

export function CreateWorkspaceForm() {
  const router = useRouter()
  const [isNavigating, startTransition] = useTransition()
  // Enquanto o usuário não editar o endereço, ele acompanha o nome.
  const slugEditedRef = useRef(false)
  const form = useForm<CreateWorkspaceInput>({
    resolver: zodResolver(createWorkspaceSchema),
    defaultValues: { name: "", slug: "" },
  })

  async function onSubmit(values: CreateWorkspaceInput) {
    try {
      const result = await createWorkspace(values)
      if (!result.ok) return applyActionError(form, result)
      toast.success("Workspace criado!")
      startTransition(() => router.push(`/${result.data.slug}/dashboard`))
    } catch {
      toast.error(NETWORK_ERROR_MESSAGE)
    }
  }

  const pending = form.formState.isSubmitting || isNavigating

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4" noValidate>
        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Nome do workspace</FormLabel>
              <FormControl>
                <Input
                  autoComplete="organization"
                  placeholder="Ex.: Acme Vendas"
                  autoFocus
                  {...field}
                  onChange={(event) => {
                    field.onChange(event)
                    if (!slugEditedRef.current) {
                      form.setValue("slug", slugify(event.target.value), {
                        shouldValidate: form.formState.isSubmitted,
                      })
                    }
                  }}
                />
              </FormControl>
              <FormDescription>Normalmente, o nome da sua empresa ou time.</FormDescription>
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
                    placeholder="acme-vendas"
                    {...field}
                    onChange={(event) => {
                      slugEditedRef.current = true
                      field.onChange(event.target.value.toLowerCase())
                    }}
                  />
                </FormControl>
              </div>
              <FormDescription>
                Gerado a partir do nome. Letras minúsculas, números e hífens.
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />
        <SubmitButton className="w-full" pending={pending} pendingLabel="Criando workspace…">
          Criar workspace
        </SubmitButton>
      </form>
    </Form>
  )
}
