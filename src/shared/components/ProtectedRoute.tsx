import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useCurrentUser } from '@/features/auth/hooks'
import { AuthFormSkeleton } from './skeletons'

export function ProtectedRoute() {
  const location = useLocation()
  const { data: user, isLoading, isError } = useCurrentUser()

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gv-bg p-6">
        <AuthFormSkeleton />
      </div>
    )
  }

  if (isError || !user) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />
  }

  return <Outlet />
}
