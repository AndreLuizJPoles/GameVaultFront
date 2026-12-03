import type { ListPrivacy } from '@/shared/api/types'

export const LIST_PRIVACY_LABELS: Record<ListPrivacy, string> = {
  public: 'Pública',
  private: 'Privada',
  unlisted: 'Não listada',
}

export const LIST_PRIVACY_HINTS: Record<ListPrivacy, string> = {
  public: 'Qualquer pessoa pode descobrir e ver',
  private: 'Só você pode ver',
  unlisted: 'Quem tiver o link pode ver',
}
