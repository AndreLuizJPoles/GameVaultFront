import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Link, useNavigate } from 'react-router-dom'
import { AuthLayout } from '@/shared/components/AuthLayout'
import { getApiErrorMessage } from '@/shared/api/client'
import { useRegister } from '../hooks'
import { registerSchema, type RegisterFormValues } from '../schemas'

export function RegisterPage() {
  const navigate = useNavigate()
  const registerMutation = useRegister()

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      email: '',
      username: '',
      display_name: '',
      password: '',
      confirm_password: '',
    },
  })

  const onSubmit = handleSubmit(async (values) => {
    try {
      await registerMutation.mutateAsync({
        email: values.email,
        username: values.username,
        password: values.password,
        display_name: values.display_name || undefined,
      })
      navigate('/', { replace: true })
    } catch {
      // error surface via mutation.error
    }
  })

  return (
    <AuthLayout
      title="Criar conta"
      subtitle="Monte seu perfil e comece a explorar jogos."
    >
      <form onSubmit={onSubmit} className="space-y-4" noValidate>
        <div className="space-y-1.5">
          <label htmlFor="email" className="text-sm font-medium text-gv-text">
            E-mail
          </label>
          <input
            id="email"
            type="email"
            autoComplete="email"
            aria-invalid={Boolean(errors.email)}
            className="w-full rounded-xl border border-gv-border bg-gv-elevated px-3 py-2.5 text-sm outline-none transition focus:border-gv-accent/60 focus:ring-2 focus:ring-gv-accent/20"
            {...register('email')}
          />
          {errors.email ? (
            <p className="text-xs text-gv-danger">{errors.email.message}</p>
          ) : null}
        </div>

        <div className="space-y-1.5">
          <label htmlFor="username" className="text-sm font-medium text-gv-text">
            Nome de usuário
          </label>
          <input
            id="username"
            type="text"
            autoComplete="username"
            aria-invalid={Boolean(errors.username)}
            className="w-full rounded-xl border border-gv-border bg-gv-elevated px-3 py-2.5 text-sm outline-none transition focus:border-gv-accent/60 focus:ring-2 focus:ring-gv-accent/20"
            {...register('username')}
          />
          {errors.username ? (
            <p className="text-xs text-gv-danger">{errors.username.message}</p>
          ) : null}
        </div>

        <div className="space-y-1.5">
          <label htmlFor="display_name" className="text-sm font-medium text-gv-text">
            Nome de exibição <span className="text-gv-muted">(opcional)</span>
          </label>
          <input
            id="display_name"
            type="text"
            autoComplete="nickname"
            aria-invalid={Boolean(errors.display_name)}
            className="w-full rounded-xl border border-gv-border bg-gv-elevated px-3 py-2.5 text-sm outline-none transition focus:border-gv-accent/60 focus:ring-2 focus:ring-gv-accent/20"
            {...register('display_name')}
          />
          {errors.display_name ? (
            <p className="text-xs text-gv-danger">{errors.display_name.message}</p>
          ) : null}
        </div>

        <div className="space-y-1.5">
          <label htmlFor="password" className="text-sm font-medium text-gv-text">
            Senha
          </label>
          <input
            id="password"
            type="password"
            autoComplete="new-password"
            aria-invalid={Boolean(errors.password)}
            className="w-full rounded-xl border border-gv-border bg-gv-elevated px-3 py-2.5 text-sm outline-none transition focus:border-gv-accent/60 focus:ring-2 focus:ring-gv-accent/20"
            {...register('password')}
          />
          {errors.password ? (
            <p className="text-xs text-gv-danger">{errors.password.message}</p>
          ) : null}
        </div>

        <div className="space-y-1.5">
          <label htmlFor="confirm_password" className="text-sm font-medium text-gv-text">
            Confirmar senha
          </label>
          <input
            id="confirm_password"
            type="password"
            autoComplete="new-password"
            aria-invalid={Boolean(errors.confirm_password)}
            className="w-full rounded-xl border border-gv-border bg-gv-elevated px-3 py-2.5 text-sm outline-none transition focus:border-gv-accent/60 focus:ring-2 focus:ring-gv-accent/20"
            {...register('confirm_password')}
          />
          {errors.confirm_password ? (
            <p className="text-xs text-gv-danger">{errors.confirm_password.message}</p>
          ) : null}
        </div>

        {registerMutation.isError ? (
          <p className="rounded-xl border border-gv-danger/30 bg-gv-danger/10 px-3 py-2 text-sm text-gv-danger" role="alert">
            {getApiErrorMessage(registerMutation.error, 'Não foi possível criar a conta.')}
          </p>
        ) : null}

        <button
          type="submit"
          disabled={isSubmitting || registerMutation.isPending}
          className="w-full rounded-xl bg-gv-accent px-4 py-2.5 text-sm font-semibold text-gv-bg transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {registerMutation.isPending ? 'Criando...' : 'Criar conta'}
        </button>
      </form>

      <p className="mt-5 text-center text-sm text-gv-muted">
        Já tem conta?{' '}
        <Link to="/login" className="font-medium text-gv-accent hover:underline">
          Entrar
        </Link>
      </p>
    </AuthLayout>
  )
}
