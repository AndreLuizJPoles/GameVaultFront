import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { fetchCurrentUser, login, logout, register } from './api'
import type { AuthCredentials, RegisterPayload } from '@/shared/api/types'

export const authKeys = {
  me: ['auth', 'me'] as const,
}

export function useCurrentUser() {
  return useQuery({
    queryKey: authKeys.me,
    queryFn: fetchCurrentUser,
    retry: false,
    staleTime: 1000 * 60 * 5,
  })
}

export function useLogin() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (payload: AuthCredentials) => login(payload),
    onSuccess: async (user) => {
      if (user && typeof user === 'object' && 'id' in user) {
        queryClient.setQueryData(authKeys.me, user)
        return
      }
      await queryClient.invalidateQueries({ queryKey: authKeys.me })
    },
  })
}

export function useRegister() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (payload: RegisterPayload) => register(payload),
    onSuccess: async (user) => {
      if (user && typeof user === 'object' && 'id' in user) {
        queryClient.setQueryData(authKeys.me, user)
        return
      }
      await queryClient.invalidateQueries({ queryKey: authKeys.me })
    },
  })
}

export function useLogout() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: logout,
    onSettled: () => {
      queryClient.setQueryData(authKeys.me, null)
      queryClient.clear()
    },
  })
}
