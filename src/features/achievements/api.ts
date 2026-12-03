import { apiClient } from '@/shared/api/client'
import type { Achievement, AchievementsResponse } from '@/shared/api/types'

function normalizeAchievement(raw: unknown): Achievement | null {
  if (!raw || typeof raw !== 'object') return null
  const row = raw as Record<string, unknown>
  const key =
    (typeof row.key === 'string' && row.key) ||
    (typeof row.code === 'string' && row.code) ||
    (typeof row.id === 'string' && row.id) ||
    null

  if (!key) return null

  const unlocked =
    row.unlocked === true ||
    row.is_unlocked === true ||
    (typeof row.unlocked_at === 'string' && row.unlocked_at.length > 0)

  return {
    key,
    code: typeof row.code === 'string' ? row.code : undefined,
    id: typeof row.id === 'string' ? row.id : undefined,
    title:
      (typeof row.title === 'string' && row.title) ||
      (typeof row.name === 'string' && row.name) ||
      (typeof row.label === 'string' && row.label) ||
      null,
    name: typeof row.name === 'string' ? row.name : null,
    label: typeof row.label === 'string' ? row.label : null,
    description: typeof row.description === 'string' ? row.description : null,
    unlocked,
    unlocked_at: typeof row.unlocked_at === 'string' ? row.unlocked_at : null,
    icon: typeof row.icon === 'string' ? row.icon : null,
  }
}

export function normalizeAchievements(
  data: AchievementsResponse | Achievement[] | { achievements?: unknown[] },
): AchievementsResponse {
  const rows = Array.isArray(data)
    ? data
    : Array.isArray((data as AchievementsResponse).results)
      ? (data as AchievementsResponse).results
      : Array.isArray((data as { achievements?: unknown[] }).achievements)
        ? (data as { achievements: unknown[] }).achievements
        : []

  const results = rows
    .map((item) => normalizeAchievement(item))
    .filter((item): item is Achievement => item != null)

  return {
    results,
    count: Array.isArray(data) ? results.length : ((data as AchievementsResponse).count ?? results.length),
  }
}

export async function fetchMyAchievements() {
  const { data } = await apiClient.get<
    AchievementsResponse | Achievement[] | { achievements?: unknown[] }
  >('/achievements/me')
  return normalizeAchievements(data)
}
