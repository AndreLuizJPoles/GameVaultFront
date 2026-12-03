import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Link, useNavigate } from 'react-router-dom'
import { AuthLayout } from '@/shared/components/AuthLayout'
import { getApiErrorMessage } from '@/shared/api/client'
import { useLogin } from '../hooks'
import { loginSchema, type LoginFormValues } from '../schemas'

export function LoginPage() {
  const navigate = useNavigate()
  const loginMutation = useLogin()

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email_or_username: '',
      password: '',
    },
  })

  const onSubmit = handleSubmit(async (values) => {
    try {
      await loginMutation.mutateAsync(values)
      navigate('/', { replace: true })
    } catch {
      // error surface via mutation.error
    }
  })

  return (
    <AuthLayout
      title="Entrar"
      subtitle="Acesse sua conta para continuar no GameVault."
    >
      <form onSubmit={onSubmit} className="space-y-4" noValidate>
        <div className="space-y-1.5">
          <label htmlFor="email_or_username" className="text-sm font-medium text-gv-text">
            E-mail ou usuário
          </label>
          <input
            id="email_or_username"
            type="text"
            autoComplete="username"
            aria-invalid={Boolean(errors.email_or_username)}
            className="w-full rounded-xl border border-gv-border bg-gv-elevated px-3 py-2.5 text-sm outline-none transition focus:border-gv-accent/60 focus:ring-2 focus:ring-gv-accent/20"
            {...register('email_or_username')}
          />
          {errors.email_or_username ? (
            <p className="text-xs text-gv-danger">{errors.email_or_username.message}</p>
          ) : null}
        </div>

        <div className="space-y-1.5">
          <label htmlFor="password" className="text-sm font-medium text-gv-text">
            Senha
          </label>
          <input
            id="password"
            type="password"
            autoComplete="current-password"
            aria-invalid={Boolean(errors.password)}
            className="w-full rounded-xl border border-gv-border bg-gv-elevated px-3 py-2.5 text-sm outline-none transition focus:border-gv-accent/60 focus:ring-2 focus:ring-gv-accent/20"
            {...register('password')}
          />
          {errors.password ? (
            <p className="text-xs text-gv-danger">{errors.password.message}</p>
          ) : null}
        </div>

        {loginMutation.isError ? (
          <p className="rounded-xl border border-gv-danger/30 bg-gv-danger/10 px-3 py-2 text-sm text-gv-danger" role="alert">
            {getApiErrorMessage(loginMutation.error, 'Não foi possível entrar. Verifique suas credenciais.')}
          </p>
        ) : null}

        <button
          type="submit"
          disabled={isSubmitting || loginMutation.isPending}
          className="w-full rounded-xl bg-gv-accent px-4 py-2.5 text-sm font-semibold text-gv-bg transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loginMutation.isPending ? 'Entrando...' : 'Entrar'}
        </button>
      </form>

      <p className="mt-5 text-center text-sm text-gv-muted">
        Ainda não tem conta?{' '}
        <Link to="/cadastro" className="font-medium text-gv-accent hover:underline">
          Criar conta
        </Link>
      </p>
    </AuthLayout>
  )
}
