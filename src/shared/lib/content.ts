import type {
  ContentAuthor,
  GameList,
  RankingItem,
  Review,
  ReviewComment,
} from '@/shared/api/types'

export function isReviewLiked(review: Pick<Review, 'liked_by_me' | 'is_liked'>) {
  return Boolean(review.liked_by_me ?? review.is_liked)
}

export function isReviewSaved(review: Pick<Review, 'saved_by_me' | 'is_saved'>) {
  return Boolean(review.saved_by_me ?? review.is_saved)
}

export function isListLiked(list: Pick<GameList, 'liked_by_me' | 'is_liked'>) {
  return Boolean(list.liked_by_me ?? list.is_liked)
}

export function getListItems(list: Pick<GameList, 'items' | 'games'>) {
  return list.items ?? list.games ?? []
}

export function getReviewAuthor(
  review: Pick<Review, 'author' | 'user'>,
): ContentAuthor | null {
  return review.author ?? review.user ?? null
}

export function getCommentAuthor(
  comment: Pick<ReviewComment, 'author' | 'user'>,
): ContentAuthor | null {
  return comment.author ?? comment.user ?? null
}

export function getListOwner(
  list: Pick<GameList, 'owner' | 'author' | 'user'>,
): ContentAuthor | null {
  return list.owner ?? list.author ?? list.user ?? null
}

export function getAuthorDisplayName(author: ContentAuthor | null | undefined) {
  if (!author) return 'Usuário'
  return author.display_name || author.username || 'Usuário'
}

export function getRankingScore(item: RankingItem) {
  if (item.bayesian_score != null) return Number(item.bayesian_score)
  if (item.score != null) return Number(item.score)
  if (item.rating_average != null) return Number(item.rating_average)
  if (item.average != null) return Number(item.average)
  if (item.my_score != null) return Number(item.my_score)
  return null
}

export function getRankingAverage(item: RankingItem) {
  if (item.rating_average != null) return Number(item.rating_average)
  if (item.average != null) return Number(item.average)
  return null
}
