export const ACHIEVEMENT_LABELS: Record<
  string,
  { title: string; description: string }
> = {
  first_rating: {
    title: 'Primeira nota',
    description: 'Avalie seu primeiro jogo',
  },
  first_review: {
    title: 'Primeira review',
    description: 'Publique sua primeira review',
  },
  first_list: {
    title: 'Primeira lista',
    description: 'Crie sua primeira lista',
  },
  library_10: {
    title: 'Biblioteca 10',
    description: 'Tenha 10 jogos na biblioteca',
  },
  library_50: {
    title: 'Biblioteca 50',
    description: 'Tenha 50 jogos na biblioteca',
  },
  ratings_10: {
    title: '10 avaliações',
    description: 'Avalie 10 jogos diferentes',
  },
  social_first_follow: {
    title: 'Primeiro follow',
    description: 'Siga outro usuário pela primeira vez',
  },
  first_follow: {
    title: 'Primeiro follow',
    description: 'Siga outro usuário pela primeira vez',
  },
  hours_100: {
    title: '100 horas',
    description: 'Some 100 horas jogadas na biblioteca',
  },
  finished_5: {
    title: '5 finalizados',
    description: 'Marque 5 jogos como finished ou completed_100',
  },
  favorites_5: {
    title: 'Favoritos',
    description: 'Marque 5 jogos como favoritos',
  },
}

export function getAchievementTitle(key: string, fallback?: string | null) {
  return fallback || ACHIEVEMENT_LABELS[key]?.title || key
}

export function getAchievementDescription(key: string, fallback?: string | null) {
  return fallback || ACHIEVEMENT_LABELS[key]?.description || ''
}
