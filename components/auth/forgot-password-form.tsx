"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { useRouter } from "next/navigation"
import { useTransition } from "react"
import { useForm } from "react-hook-form"
import { toast } from "sonner"

import { requestPasswordReset } from "@/actions/auth"
import { SubmitButton } from "@/components/shared/submit-button"
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import { applyActionError, NETWORK_ERROR_MESSAGE } from "@/lib/forms"
import { forgotPasswordSchema, type ForgotPasswordInput } from "@/lib/validations/auth"

export function ForgotPasswordForm() {
  const router = useRouter()
  const [isNavigating, startTransition] = useTransition()
  const form = useForm<ForgotPasswordInput>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: "" },
  })

  async function onSubmit(values: ForgotPasswordInput) {
    try {
      const result = await requestPasswordReset(values)
      if (!result.ok) return applyActionError(form, result)
      startTransition(() => router.push(result.data.redirectTo))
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
          name="email"
          render={({ field }) => (
            <FormItem>
              <FormLabel>E-mail</FormLabel>
              <FormControl>
                <Input
                  type="email"
                  autoComplete="email"
                  placeholder="voce@empresa.com.br"
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <SubmitButton className="w-full" pending={pending} pendingLabel="Enviando…">
          Enviar link de recuperação
        </SubmitButton>
      </form>
    </Form>
  )
}
