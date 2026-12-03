import { useMemo, useState, type ReactNode } from 'react'
import { Heart, Library, ListMusic, Lock, Users } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import axios from 'axios'
import { useCurrentUser } from '@/features/auth/hooks'
import { FollowButton } from '@/features/users/components/FollowButton'
import {
  usePublicProfile,
  useUserFollowers,
  useUserFollowing,
  useUserLibrary,
  useUserLists,
  useUserReviews,
} from '@/features/users/hooks'
import { ReviewCard } from '@/features/reviews/components/ReviewCard'
import { getApiErrorMessage } from '@/shared/api/client'
import { ListCard } from '@/shared/components/ListCard'
import { StatusChip } from '@/shared/components/StatusChip'
import { UserAvatar } from '@/shared/components/UserAvatar'
import { getGameImageUrl } from '@/shared/lib/games'
import {
  canViewFollowers,
  canViewLibrary,
  canViewLists,
  getAccentColor,
  getAvatarUrl,
  getBannerUrl,
  getBio,
  getDisplayName,
  getSocialLinks,
  isFollowingProfile,
  isOwnProfile,
} from '@/shared/lib/profile'

type ProfileTab = 'reviews' | 'lists' | 'library' | 'followers' | 'following'

export function PublicProfilePage() {
  const { username = '' } = useParams<{ username: string }>()
  const { data: currentUser } = useCurrentUser()
  const profileQuery = usePublicProfile(username)
  const profile = profileQuery.data
  const isOwn = isOwnProfile(profile, currentUser?.username)
  const libraryAllowed = isOwn || canViewLibrary(profile)
  const listsAllowed = isOwn || canViewLists(profile)
  const followersAllowed = isOwn || canViewFollowers(profile)

  const [tab, setTab] = useState<ProfileTab>('reviews')

  const reviewsQuery = useUserReviews(username, 1, tab === 'reviews')
  const listsQuery = useUserLists(username, 1, tab === 'lists' && listsAllowed)
  const libraryQuery = useUserLibrary(
    username,
    1,
    tab === 'library' && libraryAllowed,
  )
  const followersQuery = useUserFollowers(
    username,
    1,
    tab === 'followers' && followersAllowed,
  )
  const followingQuery = useUserFollowing(
    username,
    1,
    tab === 'following' && followersAllowed,
  )

  const displayName = getDisplayName(profile)
  const bio = getBio(profile)
  const avatarUrl = getAvatarUrl(profile)
  const bannerUrl = getBannerUrl(profile)
  const accent = getAccentColor(profile) || '#66c0f4'
  const socialLinks = getSocialLinks(profile)
  const socialEntries = Object.entries(socialLinks).filter(
    ([, value]) => Boolean(value),
  )

  const tabs = useMemo(() => {
    const items: Array<{ id: ProfileTab; label: string }> = [
      { id: 'reviews', label: 'Reviews' },
      { id: 'lists', label: 'Listas' },
    ]
    if (libraryAllowed) items.push({ id: 'library', label: 'Biblioteca' })
    if (followersAllowed) {
      items.push({
        id: 'followers',
        label: `Seguidores (${profile?.followers_count ?? 0})`,
      })
      items.push({
        id: 'following',
        label: `Seguindo (${profile?.following_count ?? 0})`,
      })
    }
    return items
  }, [
    followersAllowed,
    libraryAllowed,
    profile?.followers_count,
    profile?.following_count,
  ])

  if (profileQuery.isLoading) {
    return (
      <div className="mx-auto max-w-4xl animate-pulse space-y-4">
        <div className="h-40 rounded-2xl bg-gv-elevated" />
        <div className="h-8 w-48 rounded bg-gv-elevated" />
        <div className="h-4 w-72 rounded bg-gv-elevated" />
      </div>
    )
  }

  if (profileQuery.isError) {
    const status = axios.isAxiosError(profileQuery.error)
      ? profileQuery.error.response?.status
      : undefined
    const isPrivate = status === 403
    const isMissing = status === 404

    return (
      <div className="mx-auto max-w-4xl rounded-2xl border border-dashed border-gv-border bg-gv-surface/50 px-6 py-12 text-center">
        <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-gv-elevated text-gv-violet">
          <Lock className="h-6 w-6" aria-hidden />
        </div>
        <p className="font-display text-lg font-semibold text-gv-text">
          {isPrivate
            ? 'Perfil privado'
            : isMissing
              ? 'Usuário não encontrado'
              : 'Não foi possível carregar o perfil'}
        </p>
        <p className="mx-auto mt-2 max-w-md text-sm text-gv-muted">
          {isPrivate
            ? 'Este perfil está privado. Só o dono pode ver os detalhes.'
            : getApiErrorMessage(
                profileQuery.error,
                'Tente novamente em instantes.',
              )}
        </p>
      </div>
    )
  }

  if (!profile) return null

  const reviews = reviewsQuery.data?.results ?? []
  const lists = listsQuery.data?.results ?? []
  const library = libraryQuery.data?.results ?? []
  const followers = followersQuery.data?.results ?? []
  const following = followingQuery.data?.results ?? []

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <section className="overflow-hidden rounded-2xl border border-gv-border bg-gv-surface">
        <div
          className="relative h-36 bg-gv-elevated md:h-44"
          style={{
            background: bannerUrl
              ? undefined
              : `linear-gradient(135deg, ${accent}33, #171c24 70%)`,
          }}
        >
          {bannerUrl ? (
            <img
              src={bannerUrl}
              alt=""
              className="h-full w-full object-cover"
              loading="lazy"
            />
          ) : null}
        </div>

        <div className="relative space-y-4 px-4 pb-5 pt-0 md:px-6">
          <div className="-mt-10 flex flex-wrap items-end justify-between gap-4">
            <UserAvatar
              name={displayName}
              src={avatarUrl}
              size="xl"
              accentColor={accent}
              className="border-4 border-gv-surface"
            />

            <div className="flex flex-wrap items-center gap-2 pb-1">
              {isOwn ? (
                <Link
                  to="/perfil"
                  className="rounded-xl border border-gv-border bg-gv-elevated px-4 py-2.5 text-sm font-medium text-gv-text hover:border-gv-accent/40"
                >
                  Editar perfil
                </Link>
              ) : (
                <FollowButton
                  username={username}
                  initialFollowing={isFollowingProfile(profile)}
                />
              )}
            </div>
          </div>

          <div className="space-y-2">
            <div>
              <h1 className="font-display text-2xl font-bold text-gv-text md:text-3xl">
                {displayName}
              </h1>
              <p className="text-sm text-gv-muted">@{profile.username}</p>
            </div>

            {bio ? (
              <p className="max-w-2xl whitespace-pre-wrap text-sm text-gv-muted">
                {bio}
              </p>
            ) : null}

            <div className="flex flex-wrap gap-4 text-sm text-gv-muted">
              <span className="inline-flex items-center gap-1.5">
                <Users className="h-4 w-4 text-gv-accent" aria-hidden />
                <strong className="text-gv-text">
                  {profile.followers_count ?? 0}
                </strong>{' '}
                seguidores
              </span>
              <span>
                <strong className="text-gv-text">
                  {profile.following_count ?? 0}
                </strong>{' '}
                seguindo
              </span>
            </div>

            {socialEntries.length > 0 ? (
              <div className="flex flex-wrap gap-2 pt-1">
                {socialEntries.map(([label, url]) => (
                  <a
                    key={label}
                    href={url.startsWith('http') ? url : `https://${url}`}
                    target="_blank"
                    rel="noreferrer"
                    className="rounded-full border border-gv-border px-2.5 py-1 text-xs text-gv-accent hover:border-gv-accent/40"
                  >
                    {label}
                  </a>
                ))}
              </div>
            ) : null}
          </div>
        </div>
      </section>

      <div
        className="flex gap-2 overflow-x-auto pb-1 gv-scrollbar"
        role="tablist"
        aria-label="Abas do perfil"
      >
        {tabs.map((item) => {
          const isActive = tab === item.id
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setTab(item.id)}
              className={[
                'shrink-0 rounded-full border px-3 py-1.5 text-xs font-medium transition',
                isActive
                  ? 'border-gv-accent/40 bg-gv-accent/15 text-gv-accent'
                  : 'border-gv-border bg-gv-surface text-gv-muted hover:text-gv-text',
              ].join(' ')}
            >
              {item.label}
            </button>
          )
        })}
      </div>

      {tab === 'reviews' ? (
        <section className="space-y-4">
          {reviewsQuery.isLoading ? (
            <p className="text-sm text-gv-muted">Carregando reviews...</p>
          ) : null}
          {reviewsQuery.isError ? (
            <p className="text-sm text-gv-danger" role="alert">
              {getApiErrorMessage(
                reviewsQuery.error,
                'Não foi possível carregar as reviews.',
              )}
            </p>
          ) : null}
          {!reviewsQuery.isLoading &&
          !reviewsQuery.isError &&
          reviews.length === 0 ? (
            <EmptyState
              icon={<Heart className="h-6 w-6" aria-hidden />}
              title="Nenhuma review ainda"
              description="Quando houver reviews públicas, elas aparecem aqui."
            />
          ) : null}
          {reviews.map((review) => (
            <ReviewCard
              key={review.id}
              review={review}
              currentUserId={currentUser?.id}
            />
          ))}
        </section>
      ) : null}

      {tab === 'lists' ? (
        <section className="space-y-4">
          {!listsAllowed ? (
            <PrivateState message="As listas deste perfil estão privadas." />
          ) : null}
          {listsAllowed && listsQuery.isLoading ? (
            <p className="text-sm text-gv-muted">Carregando listas...</p>
          ) : null}
          {listsAllowed && listsQuery.isError ? (
            <p className="text-sm text-gv-danger" role="alert">
              {getApiErrorMessage(
                listsQuery.error,
                'Não foi possível carregar as listas.',
              )}
            </p>
          ) : null}
          {listsAllowed &&
          !listsQuery.isLoading &&
          !listsQuery.isError &&
          lists.length === 0 ? (
            <EmptyState
              icon={<ListMusic className="h-6 w-6" aria-hidden />}
              title="Nenhuma lista pública"
              description="Este usuário ainda não publicou listas visíveis."
            />
          ) : null}
          {listsAllowed && lists.length > 0 ? (
            <div className="grid gap-3 sm:grid-cols-2">
              {lists.map((list) => (
                <ListCard key={list.id} list={list} />
              ))}
            </div>
          ) : null}
        </section>
      ) : null}

      {tab === 'library' ? (
        <section className="space-y-4">
          {!libraryAllowed ? (
            <PrivateState message="A biblioteca deste perfil está privada." />
          ) : null}
          {libraryAllowed && libraryQuery.isLoading ? (
            <p className="text-sm text-gv-muted">Carregando biblioteca...</p>
          ) : null}
          {libraryAllowed && libraryQuery.isError ? (
            <PrivateOrError
              error={libraryQuery.error}
              fallback="Não foi possível carregar a biblioteca."
              privateMessage="A biblioteca deste perfil está privada."
            />
          ) : null}
          {libraryAllowed &&
          !libraryQuery.isLoading &&
          !libraryQuery.isError &&
          library.length === 0 ? (
            <EmptyState
              icon={<Library className="h-6 w-6" aria-hidden />}
              title="Biblioteca vazia"
              description="Nenhum jogo visível nesta biblioteca."
            />
          ) : null}
          {libraryAllowed
            ? library.map((entry) => {
                const game = entry.game
                const image = game ? getGameImageUrl(game) : null
                return (
                  <div
                    key={entry.id}
                    className="flex gap-3 rounded-2xl border border-gv-border bg-gv-surface p-3"
                  >
                    <div className="h-20 w-14 shrink-0 overflow-hidden rounded-lg bg-gv-elevated">
                      {image ? (
                        <img
                          src={image}
                          alt=""
                          className="h-full w-full object-cover"
                          loading="lazy"
                        />
                      ) : null}
                    </div>
                    <div className="min-w-0 flex-1 space-y-1">
                      {game?.slug ? (
                        <Link
                          to={`/jogo/${game.slug}`}
                          className="font-display text-base font-semibold text-gv-text hover:text-gv-accent"
                        >
                          {game.name}
                        </Link>
                      ) : (
                        <p className="font-display text-base font-semibold text-gv-text">
                          {game?.name || 'Jogo'}
                        </p>
                      )}
                      <StatusChip status={entry.status} />
                    </div>
                  </div>
                )
              })
            : null}
        </section>
      ) : null}

      {(tab === 'followers' || tab === 'following') && (
        <section className="space-y-4">
          {!followersAllowed ? (
            <PrivateState message="A lista de seguidores deste perfil está privada." />
          ) : null}
          {followersAllowed ? (
            <PeopleList
              isLoading={
                tab === 'followers'
                  ? followersQuery.isLoading
                  : followingQuery.isLoading
              }
              isError={
                tab === 'followers'
                  ? followersQuery.isError
                  : followingQuery.isError
              }
              error={
                tab === 'followers'
                  ? followersQuery.error
                  : followingQuery.error
              }
              people={tab === 'followers' ? followers : following}
              emptyTitle={
                tab === 'followers'
                  ? 'Nenhum seguidor ainda'
                  : 'Não segue ninguém ainda'
              }
            />
          ) : null}
        </section>
      )}
    </div>
  )
}

function EmptyState({
  icon,
  title,
  description,
}: {
  icon: ReactNode
  title: string
  description: string
}) {
  return (
    <div className="rounded-2xl border border-dashed border-gv-border bg-gv-surface/50 px-6 py-10 text-center">
      <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-gv-elevated text-gv-violet">
        {icon}
      </div>
      <p className="font-display text-lg font-semibold text-gv-text">{title}</p>
      <p className="mx-auto mt-2 max-w-md text-sm text-gv-muted">{description}</p>
    </div>
  )
}

function PrivateState({ message }: { message: string }) {
  return (
    <div className="rounded-2xl border border-dashed border-gv-border bg-gv-surface/50 px-6 py-10 text-center">
      <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-gv-elevated text-gv-violet">
        <Lock className="h-6 w-6" aria-hidden />
      </div>
      <p className="font-display text-lg font-semibold text-gv-text">Conteúdo privado</p>
      <p className="mx-auto mt-2 max-w-md text-sm text-gv-muted">{message}</p>
    </div>
  )
}

function PrivateOrError({
  error,
  fallback,
  privateMessage,
}: {
  error: unknown
  fallback: string
  privateMessage: string
}) {
  const isForbidden = axios.isAxiosError(error) && error.response?.status === 403
  if (isForbidden) return <PrivateState message={privateMessage} />
  return (
    <p className="text-sm text-gv-danger" role="alert">
      {getApiErrorMessage(error, fallback)}
    </p>
  )
}

function PeopleList({
  isLoading,
  isError,
  error,
  people,
  emptyTitle,
}: {
  isLoading: boolean
  isError: boolean
  error: unknown
  people: Array<{
    id: string
    username: string
    display_name?: string | null
    avatar_url?: string | null
  }>
  emptyTitle: string
}) {
  if (isLoading) return <p className="text-sm text-gv-muted">Carregando...</p>
  if (isError) {
    return (
      <PrivateOrError
        error={error}
        fallback="Não foi possível carregar a lista."
        privateMessage="Esta lista de conexões está privada."
      />
    )
  }
  if (people.length === 0) {
    return (
      <EmptyState
        icon={<Users className="h-6 w-6" aria-hidden />}
        title={emptyTitle}
        description="Quando houver conexões públicas, elas aparecem aqui."
      />
    )
  }

  return (
    <ul className="space-y-2">
      {people.map((person) => {
        const name = person.display_name || person.username
        return (
          <li key={person.id}>
            <Link
              to={`/u/${person.username}`}
              className="flex items-center gap-3 rounded-2xl border border-gv-border bg-gv-surface px-3 py-2.5 transition hover:border-gv-accent/40"
            >
              <UserAvatar name={name} src={person.avatar_url} size="md" />
              <div className="min-w-0">
                <p className="truncate text-sm font-medium text-gv-text">{name}</p>
                <p className="truncate text-xs text-gv-muted">@{person.username}</p>
              </div>
            </Link>
          </li>
        )
      })}
    </ul>
  )
}
