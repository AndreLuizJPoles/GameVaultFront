import { Award, Lock, Trophy } from 'lucide-react'
import { useMyAchievements } from '@/features/achievements/hooks'
import { getApiErrorMessage } from '@/shared/api/client'
import {
  getAchievementDescription,
  getAchievementTitle,
} from '@/shared/lib/achievements'
import { formatRelativeTime } from '@/shared/lib/profile'

export function AchievementsPage() {
  const achievementsQuery = useMyAchievements()
  const achievements = achievementsQuery.data?.results ?? []
  const unlockedCount = achievements.filter((item) => item.unlocked).length

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <section className="space-y-3">
        <p className="text-sm font-medium uppercase tracking-[0.14em] text-gv-violet">
          Progresso
        </p>
        <h1 className="font-display text-3xl font-bold tracking-tight text-gv-text md:text-4xl">
          Conquistas
        </h1>
        <p className="max-w-2xl text-sm text-gv-muted md:text-base">
          Badges desbloqueadas ao avaliar, revisar, organizar e interagir na comunidade.
        </p>
        {!achievementsQuery.isLoading && achievements.length > 0 ? (
          <p className="text-sm text-gv-accent">
            {unlockedCount} de {achievements.length} desbloqueadas
          </p>
        ) : null}
      </section>

      {achievementsQuery.isLoading ? (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, index) => (
            <div
              key={index}
              className="h-36 animate-pulse rounded-2xl border border-gv-border bg-gv-surface"
            />
          ))}
        </div>
      ) : null}

      {achievementsQuery.isError ? (
        <p
          className="rounded-xl border border-gv-danger/30 bg-gv-danger/10 px-4 py-3 text-sm text-gv-danger"
          role="alert"
        >
          {getApiErrorMessage(
            achievementsQuery.error,
            'Não foi possível carregar as conquistas.',
          )}
        </p>
      ) : null}

      {!achievementsQuery.isLoading &&
      !achievementsQuery.isError &&
      achievements.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-gv-border bg-gv-surface/50 px-6 py-12 text-center">
          <Trophy className="mx-auto mb-3 h-8 w-8 text-gv-violet" aria-hidden />
          <p className="font-display text-lg font-semibold text-gv-text">
            Nenhuma conquista listada
          </p>
          <p className="mx-auto mt-2 max-w-md text-sm text-gv-muted">
            Quando a API de conquistas estiver disponível, as badges aparecem aqui.
          </p>
        </div>
      ) : null}

      {achievements.length > 0 ? (
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {achievements.map((achievement) => {
            const title = getAchievementTitle(
              achievement.key,
              achievement.title || achievement.name || achievement.label,
            )
            const description = getAchievementDescription(
              achievement.key,
              achievement.description,
            )
            const isUnlocked = achievement.unlocked

            return (
              <li key={achievement.key}>
                <article
                  className={[
                    'flex h-full flex-col gap-3 rounded-2xl border p-4 transition',
                    isUnlocked
                      ? 'border-gv-accent/35 bg-gv-accent/10'
                      : 'border-gv-border bg-gv-surface opacity-75',
                  ].join(' ')}
                  aria-label={`${title}: ${isUnlocked ? 'desbloqueada' : 'bloqueada'}`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div
                      className={[
                        'flex h-11 w-11 items-center justify-center rounded-xl',
                        isUnlocked
                          ? 'bg-gv-accent/20 text-gv-accent'
                          : 'bg-gv-elevated text-gv-muted',
                      ].join(' ')}
                      aria-hidden
                    >
                      {isUnlocked ? (
                        <Award className="h-5 w-5" />
                      ) : (
                        <Lock className="h-5 w-5" />
                      )}
                    </div>
                    <span
                      className={[
                        'rounded-full px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide',
                        isUnlocked
                          ? 'bg-gv-success/15 text-gv-success'
                          : 'bg-gv-elevated text-gv-muted',
                      ].join(' ')}
                    >
                      {isUnlocked ? 'Desbloqueada' : 'Bloqueada'}
                    </span>
                  </div>

                  <div className="space-y-1">
                    <h2 className="font-display text-base font-semibold text-gv-text">
                      {title}
                    </h2>
                    {description ? (
                      <p className="text-sm leading-relaxed text-gv-muted">
                        {description}
                      </p>
                    ) : null}
                    {isUnlocked && achievement.unlocked_at ? (
                      <p className="pt-1 text-xs text-gv-accent">
                        {formatRelativeTime(achievement.unlocked_at)}
                      </p>
                    ) : null}
                  </div>
                </article>
              </li>
            )
          })}
        </ul>
      ) : null}
    </div>
  )
}
