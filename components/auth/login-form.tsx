"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { KeyRound, Mail } from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useTransition } from "react"
import { useForm } from "react-hook-form"
import { toast } from "sonner"

import { signIn, sendMagicLink } from "@/actions/auth"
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { applyActionError, NETWORK_ERROR_MESSAGE } from "@/lib/forms"
import {
  loginSchema,
  magicLinkSchema,
  type LoginInput,
  type MagicLinkInput,
} from "@/lib/validations/auth"

type LoginFormProps = {
  /** Caminho interno para voltar após o login (ex.: `/invite/abc`). */
  next?: string
  defaultEmail?: string
}

export function LoginForm({ next, defaultEmail = "" }: LoginFormProps) {
  return (
    <Tabs defaultValue="password" className="w-full">
      <TabsList className="grid w-full grid-cols-2">
        <TabsTrigger value="password">
          <KeyRound className="mr-1.5 size-4" aria-hidden />
          Senha
        </TabsTrigger>
        <TabsTrigger value="magic-link">
          <Mail className="mr-1.5 size-4" aria-hidden />
          Link mágico
        </TabsTrigger>
      </TabsList>
      <TabsContent value="password" className="mt-4">
        <PasswordLoginForm next={next} defaultEmail={defaultEmail} />
      </TabsContent>
      <TabsContent value="magic-link" className="mt-4">
        <MagicLinkForm next={next} defaultEmail={defaultEmail} />
      </TabsContent>
    </Tabs>
  )
}

function PasswordLoginForm({ next, defaultEmail }: LoginFormProps) {
  const router = useRouter()
  const [isNavigating, startTransition] = useTransition()
  const form = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: defaultEmail, password: "" },
  })

  async function onSubmit(values: LoginInput) {
    try {
      const result = await signIn(values, next)
      if (!result.ok) return applyActionError(form, result)
      toast.success("Bem-vindo de volta!")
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
        <FormField
          control={form.control}
          name="password"
          render={({ field }) => (
            <FormItem>
              <div className="flex items-center justify-between">
                <FormLabel>Senha</FormLabel>
                <Link
                  href="/forgot-password"
                  className="rounded-sm text-xs font-medium text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                >
                  Esqueceu a senha?
                </Link>
              </div>
              <FormControl>
                <PasswordInput autoComplete="current-password" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <SubmitButton className="w-full" pending={pending} pendingLabel="Entrando…">
          Entrar
        </SubmitButton>
      </form>
    </Form>
  )
}

function MagicLinkForm({ next, defaultEmail }: LoginFormProps) {
  const router = useRouter()
  const [isNavigating, startTransition] = useTransition()
  const form = useForm<MagicLinkInput>({
    resolver: zodResolver(magicLinkSchema),
    defaultValues: { email: defaultEmail },
  })

  async function onSubmit(values: MagicLinkInput) {
    try {
      const result = await sendMagicLink(values, next)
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
              <FormDescription>
                Enviaremos um link de acesso para o seu e-mail. Sem senha.
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />
        <SubmitButton className="w-full" pending={pending} pendingLabel="Enviando link…">
          Enviar link mágico
        </SubmitButton>
      </form>
    </Form>
  )
}
