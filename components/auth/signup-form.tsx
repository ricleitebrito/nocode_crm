"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { useRouter } from "next/navigation"
import { useTransition } from "react"
import { useForm } from "react-hook-form"
import { toast } from "sonner"

import { signUp } from "@/actions/auth"
import { PasswordInput } from "@/components/auth/password-input"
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
import { applyActionError, NETWORK_ERROR_MESSAGE } from "@/lib/forms"
import { PASSWORD_MIN_LENGTH, signupSchema, type SignupInput } from "@/lib/validations/auth"

type SignupFormProps = {
  next?: string
  defaultEmail?: string
}

export function SignupForm({ next, defaultEmail = "" }: SignupFormProps) {
  const router = useRouter()
  const [isNavigating, startTransition] = useTransition()
  const form = useForm<SignupInput>({
    resolver: zodResolver(signupSchema),
    defaultValues: { fullName: "", email: defaultEmail, password: "" },
  })

  async function onSubmit(values: SignupInput) {
    try {
      const result = await signUp(values, next)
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
          name="fullName"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Nome completo</FormLabel>
              <FormControl>
                <Input autoComplete="name" placeholder="Como você se chama?" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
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
        <FormField
          control={form.control}
          name="password"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Senha</FormLabel>
              <FormControl>
                <PasswordInput autoComplete="new-password" {...field} />
              </FormControl>
              <FormDescription>
                Mínimo de {PASSWORD_MIN_LENGTH} caracteres, com letras e números.
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />
        <SubmitButton className="w-full" pending={pending} pendingLabel="Criando conta…">
          Criar conta grátis
        </SubmitButton>
      </form>
    </Form>
  )
}
