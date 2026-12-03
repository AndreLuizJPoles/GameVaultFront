import type {
  PrivacySettings,
  PublicProfile,
  SocialLinks,
} from '@/shared/api/types'

export const DEFAULT_PRIVACY_SETTINGS: Required<PrivacySettings> = {
  profile_public: true,
  show_library: true,
  show_ratings: true,
  show_lists: true,
  show_followers: true,
}

export const PRIVACY_TOGGLE_LABELS: Record<keyof Required<PrivacySettings>, string> = {
  profile_public: 'Perfil público',
  show_library: 'Mostrar biblioteca',
  show_ratings: 'Mostrar notas',
  show_lists: 'Mostrar listas',
  show_followers: 'Mostrar seguidores',
}

export const PRIVACY_TOGGLE_HINTS: Record<keyof Required<PrivacySettings>, string> = {
  profile_public: 'Outras pessoas podem ver seu perfil',
  show_library: 'Visitantes veem sua biblioteca',
  show_ratings: 'Visitantes veem suas notas',
  show_lists: 'Visitantes veem suas listas públicas',
  show_followers: 'Visitantes veem seguidores e seguindo',
}

export function mergePrivacySettings(
  settings?: PrivacySettings | null,
): Required<PrivacySettings> {
  return {
    ...DEFAULT_PRIVACY_SETTINGS,
    ...(settings ?? {}),
  }
}

export function getDisplayName(profile: PublicProfile | null | undefined) {
  if (!profile) return 'Usuário'
  return (
    profile.display_name ||
    profile.profile?.display_name ||
    profile.username ||
    'Usuário'
  )
}

export function getBio(profile: PublicProfile | null | undefined) {
  if (!profile) return null
  return profile.bio ?? profile.profile?.bio ?? null
}

export function getAvatarUrl(profile: PublicProfile | null | undefined) {
  if (!profile) return null
  return profile.avatar_url ?? profile.profile?.avatar_url ?? null
}

export function getBannerUrl(profile: PublicProfile | null | undefined) {
  if (!profile) return null
  return profile.banner_url ?? profile.profile?.banner_url ?? null
}

export function getAccentColor(profile: PublicProfile | null | undefined) {
  if (!profile) return null
  return profile.accent_color ?? profile.profile?.accent_color ?? null
}

export function getSocialLinks(profile: PublicProfile | null | undefined): SocialLinks {
  const links = profile?.social_links ?? profile?.profile?.social_links ?? null
  if (!links || typeof links !== 'object') return {}
  return links
}

export function isOwnProfile(
  profile: PublicProfile | null | undefined,
  currentUsername?: string,
) {
  if (!profile) return false
  if (profile.is_own || profile.is_self) return true
  if (!currentUsername) return false
  return profile.username.toLowerCase() === currentUsername.toLowerCase()
}

export function isFollowingProfile(profile: PublicProfile | null | undefined) {
  if (!profile) return false
  return Boolean(profile.is_following ?? profile.following)
}

export function canViewLibrary(profile: PublicProfile | null | undefined) {
  if (!profile) return false
  if (profile.can_view_library != null) return profile.can_view_library
  if (profile.library_visible != null) return profile.library_visible
  const privacy = mergePrivacySettings(
    profile.privacy_settings ?? profile.profile?.privacy_settings,
  )
  return privacy.show_library
}

export function canViewLists(profile: PublicProfile | null | undefined) {
  if (!profile) return false
  if (profile.can_view_lists != null) return profile.can_view_lists
  if (profile.lists_visible != null) return profile.lists_visible
  const privacy = mergePrivacySettings(
    profile.privacy_settings ?? profile.profile?.privacy_settings,
  )
  return privacy.show_lists
}

export function canViewFollowers(profile: PublicProfile | null | undefined) {
  if (!profile) return false
  if (profile.can_view_followers != null) return profile.can_view_followers
  if (profile.followers_visible != null) return profile.followers_visible
  const privacy = mergePrivacySettings(
    profile.privacy_settings ?? profile.profile?.privacy_settings,
  )
  return privacy.show_followers
}

export function formatRelativeTime(value?: string | null) {
  if (!value) return ''
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return ''

  const diffMs = Date.now() - date.getTime()
  const minutes = Math.floor(diffMs / 60000)
  if (minutes < 1) return 'agora'
  if (minutes < 60) return `há ${minutes} min`
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `há ${hours} h`
  const days = Math.floor(hours / 24)
  if (days < 7) return `há ${days} d`
  return date.toLocaleDateString('pt-BR')
}
