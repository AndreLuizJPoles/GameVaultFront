import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { userKeys } from '@/features/users/hooks'
import { fetchFollowStatus, followUser, unfollowUser } from './api'

export const followKeys = {
  status: (username: string) => ['follows', 'status', username] as const,
}

export function useFollowStatus(username: string, enabled = true) {
  return useQuery({
    queryKey: followKeys.status(username),
    queryFn: () => fetchFollowStatus(username),
    enabled: Boolean(username) && enabled,
    staleTime: 1000 * 20,
  })
}

export function useToggleFollow(username: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (isFollowing: boolean) => {
      if (isFollowing) {
        await unfollowUser(username)
        return { following: false }
      }
      return followUser(username)
    },
    onSuccess: async (result) => {
      queryClient.setQueryData(followKeys.status(username), result)
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: userKeys.profile(username) }),
        queryClient.invalidateQueries({ queryKey: userKeys.followers(username) }),
        queryClient.invalidateQueries({ queryKey: ['feed'] }),
        queryClient.invalidateQueries({ queryKey: ['notifications'] }),
      ])
    },
  })
}
