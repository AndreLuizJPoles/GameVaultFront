export interface PrivacySettings {
  profile_public?: boolean
  show_library?: boolean
  show_ratings?: boolean
  show_lists?: boolean
  show_followers?: boolean
}

export type SocialLinks = Record<string, string>

export interface UserProfile {
  display_name: string | null
  bio: string | null
  avatar_url: string | null
  banner_url?: string | null
  accent_color?: string | null
  social_links?: SocialLinks | null
  privacy_settings?: PrivacySettings | null
  location?: string | null
  website?: string | null
}

export interface AuthUser {
  id: string
  email: string
  username: string
  profile: UserProfile
}

export interface PublicUserSummary {
  id: string
  username: string
  display_name?: string | null
  avatar_url?: string | null
}

export interface PublicProfile {
  id: string
  username: string
  display_name?: string | null
  bio?: string | null
  avatar_url?: string | null
  banner_url?: string | null
  accent_color?: string | null
  social_links?: SocialLinks | null
  privacy_settings?: PrivacySettings | null
  followers_count?: number
  following_count?: number
  is_following?: boolean
  following?: boolean
  is_own?: boolean
  is_self?: boolean
  can_view_library?: boolean
  can_view_lists?: boolean
  can_view_reviews?: boolean
  can_view_followers?: boolean
  library_visible?: boolean
  lists_visible?: boolean
  reviews_visible?: boolean
  followers_visible?: boolean
  profile?: UserProfile | null
}

export interface UpdateProfilePayload {
  display_name?: string | null
  bio?: string | null
  accent_color?: string | null
  social_links?: SocialLinks | null
  privacy_settings?: PrivacySettings | null
}

export interface FollowStatus {
  following: boolean
  is_following?: boolean
}

export type ActivityType =
  | 'review'
  | 'review_created'
  | 'rating'
  | 'rating_created'
  | 'list'
  | 'list_created'
  | 'library'
  | 'library_updated'
  | 'follow'

export interface ActivityEvent {
  id: string
  type: ActivityType | string
  actor_id?: string | null
  actor?: PublicUserSummary | null
  payload?: Record<string, unknown> | null
  created_at?: string
}

export interface PaginatedFeed {
  results: ActivityEvent[]
  count?: number
  page?: number
  page_size?: number
  total_pages?: number
  next?: string | null
  previous?: string | null
}

export type NotificationType =
  | 'follow'
  | 'review_like'
  | 'review_comment'
  | 'list_like'
  | string

export interface AppNotification {
  id: string
  type: NotificationType
  actor_id?: string | null
  actor?: PublicUserSummary | null
  payload?: Record<string, unknown> | null
  read_at?: string | null
  created_at?: string
}

export interface PaginatedNotifications {
  results: AppNotification[]
  count?: number
  page?: number
  page_size?: number
  total_pages?: number
  next?: string | null
  previous?: string | null
}

export interface UnreadCountResponse {
  count?: number
  unread_count?: number
}

export interface PaginatedUsers {
  results: PublicUserSummary[]
  count?: number
  page?: number
  page_size?: number
  total_pages?: number
  next?: string | null
  previous?: string | null
}

export interface AuthCredentials {
  email_or_username: string
  password: string
}

export interface RegisterPayload {
  email: string
  username: string
  password: string
  display_name?: string
}

export interface GenreRef {
  id?: string | number | null
  name: string
  slug: string
}

export interface PlatformRef {
  id?: string | number | null
  name: string
  slug: string
}

export type LibraryStatus =
  | 'wishlist'
  | 'playing'
  | 'paused'
  | 'abandoned'
  | 'finished'
  | 'completed_100'

export interface GameSummary {
  id?: string | number | null
  rawg_id?: number
  slug: string
  name: string
  cover_url?: string | null
  background_image?: string | null
  released?: string | null
  released_at?: string | null
  rating?: number | null
  metacritic?: number | null
  genres?: GenreRef[]
  platforms?: PlatformRef[]
}

export interface Rating {
  game_id: string
  score: number
  updated_at?: string
}

export interface LibraryEntry {
  id: string
  game_id: string
  game?: GameSummary | null
  status: LibraryStatus
  notes?: string | null
  hours_played?: number | null
  started_at?: string | null
  finished_at?: string | null
  is_favorite: boolean
  updated_at?: string
}

export interface GameDetail extends GameSummary {
  description?: string | null
  synced_at?: string | null
  my_rating?: number | Rating | null
  library_entry?: LibraryEntry | null
  is_favorite?: boolean
}

export interface PaginatedGames {
  results: GameSummary[]
  count?: number
  page?: number
  page_size?: number
  total_pages?: number
  next?: string | null
  previous?: string | null
}

export interface ListGamesParams {
  q?: string
  genre?: string
  platform?: string
  ordering?: string
  page?: number
  page_size?: number
}

export interface RatingSummary {
  count: number
  average: number | null
}

export interface UpsertRatingPayload {
  score: number
}

export interface UpsertLibraryPayload {
  status: LibraryStatus
  notes?: string | null
  hours_played?: number | null
  started_at?: string | null
  finished_at?: string | null
  is_favorite?: boolean
}

export interface PaginatedLibrary {
  results: LibraryEntry[]
  count?: number
  page?: number
  total_pages?: number
  next?: string | null
  previous?: string | null
}

export interface DiscoverSection {
  key: string
  title: string
  items: GameSummary[]
}

export interface DiscoverResponse {
  sections: DiscoverSection[]
}

export interface FilterOption {
  id?: string | number | null
  name: string
  slug: string
}

export interface ApiErrorBody {
  detail?: string | string[] | Record<string, string[]>
  message?: string
}

export interface ReviewAuthor {
  id: string
  username: string
  display_name?: string | null
  avatar_url?: string | null
}

/** Alias used by some API payloads instead of `author`. */
export type ContentAuthor = ReviewAuthor

export interface ReviewAttachment {
  id: string
  review_id?: string
  url: string
  mime_type: string
  size_bytes?: number | null
  position?: number
}

export interface Review {
  id: string
  game_id: string
  user_id: string
  title?: string | null
  body: string
  score?: number | null
  has_spoilers: boolean
  likes_count?: number
  comments_count?: number
  saves_count?: number
  liked_by_me?: boolean
  saved_by_me?: boolean
  /** @deprecated prefer liked_by_me */
  is_liked?: boolean
  /** @deprecated prefer saved_by_me */
  is_saved?: boolean
  author?: ReviewAuthor | null
  /** Some payloads use `user` instead of `author`. */
  user?: ReviewAuthor | null
  attachments?: ReviewAttachment[]
  game?: GameSummary | null
  created_at?: string
  updated_at?: string
}

export interface CreateReviewPayload {
  game_id: string
  title?: string | null
  body: string
  score?: number | null
  has_spoilers?: boolean
}

export interface UpdateReviewPayload {
  title?: string | null
  body?: string
  score?: number | null
  has_spoilers?: boolean
}

export interface ReviewComment {
  id: string
  review_id: string
  user_id: string
  body: string
  parent_id?: string | null
  likes_count?: number
  liked_by_me?: boolean
  is_liked?: boolean
  author?: ReviewAuthor | null
  user?: ReviewAuthor | null
  created_at?: string
  updated_at?: string
}

export interface CreateCommentPayload {
  body: string
  parent_id?: string | null
}

export interface PaginatedReviews {
  results: Review[]
  count?: number
  page?: number
  page_size?: number
  total_pages?: number
  next?: string | null
  previous?: string | null
}

export interface PaginatedComments {
  results: ReviewComment[]
  count?: number
  page?: number
  page_size?: number
  total_pages?: number
  next?: string | null
  previous?: string | null
}

export type ListPrivacy = 'public' | 'private' | 'unlisted'

export interface GameListOwner {
  id: string
  username: string
  display_name?: string | null
  avatar_url?: string | null
}

export interface ListGameItem {
  id?: string
  game_id: string
  position: number
  item_comment?: string | null
  game?: GameSummary | null
}

export interface GameList {
  id: string
  user_id: string
  title: string
  description?: string | null
  privacy: ListPrivacy
  cover_url?: string | null
  likes_count?: number
  games_count?: number
  liked_by_me?: boolean
  is_liked?: boolean
  owner?: GameListOwner | null
  author?: GameListOwner | null
  user?: GameListOwner | null
  items?: ListGameItem[]
  /** @deprecated prefer items */
  games?: ListGameItem[]
  created_at?: string
  updated_at?: string
}

export interface CreateListPayload {
  title: string
  description?: string | null
  privacy: ListPrivacy
}

export interface UpdateListPayload {
  title?: string
  description?: string | null
  privacy?: ListPrivacy
}

export interface AddListGamePayload {
  game_id: string
  item_comment?: string | null
}

export interface ReorderListGamesPayload {
  game_ids: string[]
}

export interface PaginatedLists {
  results: GameList[]
  count?: number
  page?: number
  page_size?: number
  total_pages?: number
  next?: string | null
  previous?: string | null
}

export interface RankingItem {
  rank?: number
  game_id: string
  game?: GameSummary | null
  score?: number
  rating_count?: number
  rating_average?: number | null
  average?: number | null
  bayesian_score?: number
  my_score?: number | null
}

export interface PaginatedRankings {
  results: RankingItem[]
  count?: number
  page?: number
  page_size?: number
  total_pages?: number
  next?: string | null
  previous?: string | null
  m?: number
  global_mean?: number | null
  meta?: {
    m?: number
    C?: number
    global_mean?: number
  }
}

export type LibraryStatusCounts = Partial<Record<LibraryStatus, number>> & {
  total?: number
}

export interface GenreBreakdownItem {
  genre?: string
  name?: string
  slug?: string
  count: number
}

export interface UserStats {
  library_by_status?: LibraryStatusCounts
  library_counts?: LibraryStatusCounts
  library_total?: number
  ratings_count?: number
  ratings_average?: number | null
  rating_average?: number | null
  reviews_count?: number
  lists_count?: number
  followers_count?: number
  following_count?: number
  hours_played?: number
  hours_played_sum?: number
  genre_breakdown?: GenreBreakdownItem[]
}

/** Backend returns GameListItem + reason (flattened). Nested `game` also accepted. */
export interface RecommendationItem extends Partial<GameSummary> {
  game?: GameSummary | null
  reason?: string | null
}

export interface RecommendationsResponse {
  results: RecommendationItem[]
  count?: number
}

export interface Achievement {
  key: string
  code?: string
  id?: string
  title?: string | null
  name?: string | null
  label?: string | null
  description?: string | null
  unlocked: boolean
  unlocked_at?: string | null
  icon?: string | null
}

export interface AchievementsResponse {
  results: Achievement[]
  count?: number
}
