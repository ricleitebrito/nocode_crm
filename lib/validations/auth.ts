import { z } from "zod"

export const PASSWORD_MIN_LENGTH = 8

const emailField = z
  .string({ required_error: "Informe seu e-mail." })
  .trim()
  .min(1, "Informe seu e-mail.")
  .email("Informe um e-mail válido.")
  .toLowerCase()

const newPasswordField = z
  .string({ required_error: "Crie uma senha." })
  .min(PASSWORD_MIN_LENGTH, `A senha deve ter pelo menos ${PASSWORD_MIN_LENGTH} caracteres.`)
  .max(72, "A senha deve ter no máximo 72 caracteres.")
  .regex(/[A-Za-z]/, "A senha deve conter pelo menos uma letra.")
  .regex(/\d/, "A senha deve conter pelo menos um número.")

/** Caminho interno para redirecionar após o login (evita open redirect). */
export const nextPathSchema = z
  .string()
  .regex(/^\/(?!\/)[^\s\\]*$/, "Caminho de redirecionamento inválido.")
  .optional()

export const loginSchema = z.object({
  email: emailField,
  password: z.string({ required_error: "Informe sua senha." }).min(1, "Informe sua senha."),
})

export const magicLinkSchema = z.object({
  email: emailField,
})

export const signupSchema = z.object({
  fullName: z
    .string({ required_error: "Informe seu nome." })
    .trim()
    .min(2, "Informe seu nome completo.")
    .max(80, "O nome deve ter no máximo 80 caracteres."),
  email: emailField,
  password: newPasswordField,
})

export const forgotPasswordSchema = z.object({
  email: emailField,
})

export const resetPasswordSchema = z
  .object({
    password: newPasswordField,
    confirmPassword: z.string({ required_error: "Confirme a nova senha." }),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "As senhas não coincidem.",
    path: ["confirmPassword"],
  })

export type LoginInput = z.infer<typeof loginSchema>
export type MagicLinkInput = z.infer<typeof magicLinkSchema>
export type SignupInput = z.infer<typeof signupSchema>
export type ForgotPasswordInput = z.infer<typeof forgotPasswordSchema>
export type ResetPasswordInput = z.infer<typeof resetPasswordSchema>
