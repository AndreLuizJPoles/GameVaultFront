import { apiClient } from '@/shared/api/client'
import type { FollowStatus } from '@/shared/api/types'

export async function followUser(username: string) {
  const { data } = await apiClient.post<FollowStatus>(
    `/follows/${encodeURIComponent(username)}`,
  )
  return {
    following: Boolean(data.following ?? data.is_following ?? true),
  }
}

export async function unfollowUser(username: string) {
  await apiClient.delete(`/follows/${encodeURIComponent(username)}`)
}

export async function fetchFollowStatus(username: string) {
  const { data } = await apiClient.get<FollowStatus>(
    `/follows/status/${encodeURIComponent(username)}`,
  )
  return {
    following: Boolean(data.following ?? data.is_following),
  }
}
