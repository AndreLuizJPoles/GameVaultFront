import { apiClient } from '@/shared/api/client'
import type { AuthCredentials, AuthUser, RegisterPayload } from '@/shared/api/types'

export async function login(payload: AuthCredentials) {
  const { data } = await apiClient.post<AuthUser>('/auth/login', payload)
  return data
}

export async function register(payload: RegisterPayload) {
  const { data } = await apiClient.post<AuthUser>('/auth/register', payload)
  return data
}

export async function logout() {
  await apiClient.post('/auth/logout')
}

export async function fetchCurrentUser() {
  const { data } = await apiClient.get<AuthUser>('/auth/me')
  return data
}

export async function refreshSession() {
  const { data } = await apiClient.post('/auth/refresh')
  return data
}
