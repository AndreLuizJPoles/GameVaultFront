import { z } from 'zod'

export const loginSchema = z.object({
  email_or_username: z
    .string()
    .min(1, 'Informe e-mail ou nome de usuário')
    .max(120, 'Texto muito longo'),
  password: z
    .string()
    .min(1, 'Informe a senha')
    .min(8, 'A senha deve ter pelo menos 8 caracteres'),
})

export type LoginFormValues = z.infer<typeof loginSchema>

export const registerSchema = z
  .object({
    email: z
      .string()
      .min(1, 'Informe o e-mail')
      .email('E-mail inválido'),
    username: z
      .string()
      .min(3, 'Mínimo de 3 caracteres')
      .max(30, 'Máximo de 30 caracteres')
      .regex(/^[a-zA-Z0-9_]+$/, 'Use apenas letras, números e underscore'),
    display_name: z
      .string()
      .max(60, 'Máximo de 60 caracteres')
      .optional()
      .or(z.literal('')),
    password: z
      .string()
      .min(8, 'A senha deve ter pelo menos 8 caracteres')
      .max(128, 'Senha muito longa'),
    confirm_password: z.string().min(1, 'Confirme a senha'),
  })
  .refine((data) => data.password === data.confirm_password, {
    message: 'As senhas não coincidem',
    path: ['confirm_password'],
  })

export type RegisterFormValues = z.infer<typeof registerSchema>
