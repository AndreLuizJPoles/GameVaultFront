import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { authKeys } from '@/features/auth/hooks'
import {
  fetchMyProfile,
  fetchPublicProfile,
  fetchUserFollowers,
  fetchUserFollowing,
  fetchUserLibrary,
  fetchUserLists,
  fetchUserReviews,
  updateMyProfile,
  uploadMyAvatar,
  uploadMyBanner,
} from './api'
import type { UpdateProfilePayload } from '@/shared/api/types'

export const userKeys = {
  all: ['users'] as const,
  me: ['users', 'me'] as const,
  profile: (username: string) => ['users', 'profile', username] as const,
  reviews: (username: string, page = 1) =>
    ['users', username, 'reviews', page] as const,
  lists: (username: string, page = 1) =>
    ['users', username, 'lists', page] as const,
  library: (username: string, page = 1) =>
    ['users', username, 'library', page] as const,
  followers: (username: string, page = 1) =>
    ['users', username, 'followers', page] as const,
  following: (username: string, page = 1) =>
    ['users', username, 'following', page] as const,
}

export function useMyProfile() {
  return useQuery({
    queryKey: userKeys.me,
    queryFn: fetchMyProfile,
    staleTime: 1000 * 60,
  })
}

export function usePublicProfile(username: string) {
  return useQuery({
    queryKey: userKeys.profile(username),
    queryFn: () => fetchPublicProfile(username),
    enabled: Boolean(username),
    staleTime: 1000 * 30,
    retry: false,
  })
}

export function useUserReviews(username: string, page = 1, enabled = true) {
  return useQuery({
    queryKey: userKeys.reviews(username, page),
    queryFn: () => fetchUserReviews(username, page),
    enabled: Boolean(username) && enabled,
    staleTime: 1000 * 30,
  })
}

export function useUserLists(username: string, page = 1, enabled = true) {
  return useQuery({
    queryKey: userKeys.lists(username, page),
    queryFn: () => fetchUserLists(username, page),
    enabled: Boolean(username) && enabled,
    staleTime: 1000 * 30,
  })
}

export function useUserLibrary(username: string, page = 1, enabled = true) {
  return useQuery({
    queryKey: userKeys.library(username, page),
    queryFn: () => fetchUserLibrary(username, page),
    enabled: Boolean(username) && enabled,
    staleTime: 1000 * 30,
    retry: false,
  })
}

export function useUserFollowers(username: string, page = 1, enabled = true) {
  return useQuery({
    queryKey: userKeys.followers(username, page),
    queryFn: () => fetchUserFollowers(username, page),
    enabled: Boolean(username) && enabled,
    staleTime: 1000 * 30,
    retry: false,
  })
}

export function useUserFollowing(username: string, page = 1, enabled = true) {
  return useQuery({
    queryKey: userKeys.following(username, page),
    queryFn: () => fetchUserFollowing(username, page),
    enabled: Boolean(username) && enabled,
    staleTime: 1000 * 30,
    retry: false,
  })
}

async function invalidateProfileCaches(
  queryClient: ReturnType<typeof useQueryClient>,
  username?: string,
) {
  await Promise.all([
    queryClient.invalidateQueries({ queryKey: authKeys.me }),
    queryClient.invalidateQueries({ queryKey: userKeys.me }),
    queryClient.invalidateQueries({ queryKey: userKeys.all }),
    username
      ? queryClient.invalidateQueries({ queryKey: userKeys.profile(username) })
      : Promise.resolve(),
  ])
}

export function useUpdateMyProfile() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (payload: UpdateProfilePayload) => updateMyProfile(payload),
    onSuccess: async () => {
      await invalidateProfileCaches(queryClient)
    },
  })
}

export function useUploadAvatar() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (file: File) => uploadMyAvatar(file),
    onSuccess: async () => {
      await invalidateProfileCaches(queryClient)
    },
  })
}

export function useUploadBanner() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (file: File) => uploadMyBanner(file),
    onSuccess: async () => {
      await invalidateProfileCaches(queryClient)
    },
  })
}
