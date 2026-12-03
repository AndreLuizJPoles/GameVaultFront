import { apiClient } from '@/shared/api/client'
import type {
  AuthUser,
  LibraryEntry,
  PaginatedLibrary,
  PaginatedLists,
  PaginatedReviews,
  PaginatedUsers,
  PublicProfile,
  UpdateProfilePayload,
} from '@/shared/api/types'
import { multipartConfig } from '@/shared/lib/multipart'

function normalizeUsers(data: PaginatedUsers | PublicProfile[] | AuthUser[]): PaginatedUsers {
  if (Array.isArray(data)) {
    return {
      results: data.map((item) => ({
        id: item.id,
        username: item.username,
        display_name:
          'display_name' in item
            ? item.display_name
            : 'profile' in item
              ? item.profile?.display_name
              : null,
        avatar_url:
          'avatar_url' in item
            ? item.avatar_url
            : 'profile' in item
              ? item.profile?.avatar_url
              : null,
      })),
      count: data.length,
      page: 1,
    }
  }

  return {
    results: data.results ?? [],
    count: data.count,
    page: data.page,
    page_size: data.page_size,
    total_pages: data.total_pages,
    next: data.next,
    previous: data.previous,
  }
}

function normalizeLibrary(data: PaginatedLibrary | LibraryEntry[]): PaginatedLibrary {
  if (Array.isArray(data)) {
    return { results: data, count: data.length, page: 1 }
  }
  return {
    results: data.results ?? [],
    count: data.count,
    page: data.page,
    total_pages: data.total_pages,
    next: data.next,
    previous: data.previous,
  }
}

export async function fetchMyProfile() {
  try {
    const { data } = await apiClient.get<AuthUser | PublicProfile>('/users/me')
    return data
  } catch {
    const { data } = await apiClient.get<AuthUser>('/auth/me')
    return data
  }
}

export async function updateMyProfile(payload: UpdateProfilePayload) {
  const { data } = await apiClient.patch<AuthUser | PublicProfile>('/users/me', payload)
  return data
}

export async function uploadMyAvatar(file: File) {
  const formData = new FormData()
  formData.append('file', file)
  const { data } = await apiClient.post<AuthUser | PublicProfile>(
    '/users/me/avatar',
    formData,
    multipartConfig(),
  )
  return data
}

export async function uploadMyBanner(file: File) {
  const formData = new FormData()
  formData.append('file', file)
  const { data } = await apiClient.post<AuthUser | PublicProfile>(
    '/users/me/banner',
    formData,
    multipartConfig(),
  )
  return data
}

export async function fetchPublicProfile(username: string) {
  const { data } = await apiClient.get<PublicProfile>(
    `/users/${encodeURIComponent(username)}`,
  )
  return data
}

export async function fetchUserReviews(username: string, page = 1) {
  const { data } = await apiClient.get<PaginatedReviews>(
    `/users/${encodeURIComponent(username)}/reviews`,
    { params: { page } },
  )
  if (Array.isArray(data)) {
    return { results: data, count: data.length, page: 1 }
  }
  return {
    results: data.results ?? [],
    count: data.count,
    page: data.page,
    page_size: data.page_size,
    total_pages: data.total_pages,
    next: data.next,
    previous: data.previous,
  }
}

export async function fetchUserLists(username: string, page = 1) {
  const { data } = await apiClient.get<PaginatedLists>(
    `/users/${encodeURIComponent(username)}/lists`,
    { params: { page } },
  )
  if (Array.isArray(data)) {
    return { results: data, count: data.length, page: 1 }
  }
  return {
    results: data.results ?? [],
    count: data.count,
    page: data.page,
    page_size: data.page_size,
    total_pages: data.total_pages,
    next: data.next,
    previous: data.previous,
  }
}

export async function fetchUserLibrary(username: string, page = 1) {
  const { data } = await apiClient.get<PaginatedLibrary | LibraryEntry[]>(
    `/users/${encodeURIComponent(username)}/library`,
    { params: { page } },
  )
  return normalizeLibrary(data)
}

export async function fetchUserFollowers(username: string, page = 1) {
  const { data } = await apiClient.get<PaginatedUsers | PublicProfile[]>(
    `/users/${encodeURIComponent(username)}/followers`,
    { params: { page } },
  )
  return normalizeUsers(data)
}

export async function fetchUserFollowing(username: string, page = 1) {
  const { data } = await apiClient.get<PaginatedUsers | PublicProfile[]>(
    `/users/${encodeURIComponent(username)}/following`,
    { params: { page } },
  )
  return normalizeUsers(data)
}
