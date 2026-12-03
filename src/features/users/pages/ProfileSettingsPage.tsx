import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import axios from 'axios'
import { Link } from 'react-router-dom'
import { useCurrentUser } from '@/features/auth/hooks'
import {
  useUpdateMyProfile,
  useUploadAvatar,
  useUploadBanner,
} from '@/features/users/hooks'
import { getApiErrorMessage } from '@/shared/api/client'
import type { PrivacySettings, SocialLinks } from '@/shared/api/types'
import { UserAvatar } from '@/shared/components/UserAvatar'
import {
  DEFAULT_PRIVACY_SETTINGS,
  mergePrivacySettings,
  PRIVACY_TOGGLE_HINTS,
  PRIVACY_TOGGLE_LABELS,
} from '@/shared/lib/profile'

const SOCIAL_KEYS = ['twitter', 'instagram', 'youtube', 'twitch', 'website'] as const

export function ProfileSettingsPage() {
  const { data: user, isLoading } = useCurrentUser()
  const updateMutation = useUpdateMyProfile()
  const avatarMutation = useUploadAvatar()
  const bannerMutation = useUploadBanner()

  const [displayName, setDisplayName] = useState('')
  const [bio, setBio] = useState('')
  const [accentColor, setAccentColor] = useState('#66c0f4')
  const [socialLinks, setSocialLinks] = useState<SocialLinks>({})
  const [privacy, setPrivacy] = useState<Required<PrivacySettings>>(
    DEFAULT_PRIVACY_SETTINGS,
  )
  const [uploadError, setUploadError] = useState<string | null>(null)
  const [savedMessage, setSavedMessage] = useState<string | null>(null)

  useEffect(() => {
    if (!user) return
    setDisplayName(user.profile?.display_name || '')
    setBio(user.profile?.bio || '')
    setAccentColor(user.profile?.accent_color || '#66c0f4')
    setSocialLinks(user.profile?.social_links || {})
    setPrivacy(mergePrivacySettings(user.profile?.privacy_settings))
  }, [user])

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault()
    setSavedMessage(null)
    try {
      await updateMutation.mutateAsync({
        display_name: displayName.trim() || null,
        bio: bio.trim() || null,
        accent_color: accentColor || null,
        social_links: socialLinks,
        privacy_settings: privacy,
      })
      setSavedMessage('Perfil atualizado.')
    } catch {
      // surfaced via mutation.error
    }
  }

  const handleUpload = async (
    kind: 'avatar' | 'banner',
    file: File | null,
  ) => {
    if (!file) return
    setUploadError(null)
    try {
      if (kind === 'avatar') await avatarMutation.mutateAsync(file)
      else await bannerMutation.mutateAsync(file)
    } catch (error) {
      if (axios.isAxiosError(error) && error.response?.status === 503) {
        setUploadError(
          'Armazenamento de imagens não está configurado no servidor. Tente novamente mais tarde.',
        )
        return
      }
      setUploadError(
        getApiErrorMessage(error, 'Não foi possível enviar a imagem.'),
      )
    }
  }

  if (isLoading) {
    return (
      <div className="mx-auto max-w-2xl animate-pulse space-y-4">
        <div className="h-8 w-40 rounded bg-gv-elevated" />
        <div className="h-40 rounded-2xl bg-gv-elevated" />
      </div>
    )
  }

  if (!user) return null

  const name = user.profile?.display_name || user.username

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <section className="space-y-3">
        <p className="text-sm font-medium uppercase tracking-[0.14em] text-gv-violet">
          Conta
        </p>
        <h1 className="font-display text-3xl font-bold tracking-tight text-gv-text">
          Configurações do perfil
        </h1>
        <p className="text-sm text-gv-muted">
          Atualize como você aparece no GameVault.{' '}
          <Link to={`/u/${user.username}`} className="text-gv-accent hover:underline">
            Ver perfil público
          </Link>
        </p>
      </section>

      <section className="space-y-4 rounded-2xl border border-gv-border bg-gv-surface p-4 md:p-5">
        <div
          className="relative h-28 overflow-hidden rounded-xl bg-gv-elevated"
          style={{
            background: user.profile?.banner_url
              ? undefined
              : `linear-gradient(135deg, ${accentColor}33, #171c24 70%)`,
          }}
        >
          {user.profile?.banner_url ? (
            <img
              src={user.profile.banner_url}
              alt=""
              className="h-full w-full object-cover"
            />
          ) : null}
        </div>

        <div className="flex flex-wrap items-center gap-4">
          <UserAvatar
            name={name}
            src={user.profile?.avatar_url}
            size="lg"
            accentColor={accentColor}
          />
          <div className="flex flex-wrap gap-2">
            <label className="cursor-pointer rounded-xl border border-gv-border bg-gv-elevated px-3 py-2 text-sm text-gv-text hover:border-gv-accent/40">
              {avatarMutation.isPending ? 'Enviando avatar...' : 'Trocar avatar'}
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif"
                className="sr-only"
                disabled={avatarMutation.isPending}
                onChange={(event) => {
                  void handleUpload('avatar', event.target.files?.[0] ?? null)
                  event.target.value = ''
                }}
              />
            </label>
            <label className="cursor-pointer rounded-xl border border-gv-border bg-gv-elevated px-3 py-2 text-sm text-gv-text hover:border-gv-accent/40">
              {bannerMutation.isPending ? 'Enviando banner...' : 'Trocar banner'}
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif"
                className="sr-only"
                disabled={bannerMutation.isPending}
                onChange={(event) => {
                  void handleUpload('banner', event.target.files?.[0] ?? null)
                  event.target.value = ''
                }}
              />
            </label>
          </div>
        </div>

        {uploadError ? (
          <p className="text-sm text-gv-danger" role="alert">
            {uploadError}
          </p>
        ) : null}
      </section>

      <form onSubmit={handleSubmit} className="space-y-5 rounded-2xl border border-gv-border bg-gv-surface p-4 md:p-5">
        <div className="space-y-1.5">
          <label htmlFor="display_name" className="text-sm font-medium text-gv-text">
            Nome de exibição
          </label>
          <input
            id="display_name"
            value={displayName}
            onChange={(event) => setDisplayName(event.target.value)}
            maxLength={100}
            className="w-full rounded-xl border border-gv-border bg-gv-elevated px-3 py-2.5 text-sm outline-none focus:border-gv-accent/60 focus:ring-2 focus:ring-gv-accent/20"
          />
        </div>

        <div className="space-y-1.5">
          <label htmlFor="bio" className="text-sm font-medium text-gv-text">
            Bio
          </label>
          <textarea
            id="bio"
            value={bio}
            onChange={(event) => setBio(event.target.value)}
            rows={4}
            maxLength={500}
            className="w-full resize-y rounded-xl border border-gv-border bg-gv-elevated px-3 py-2.5 text-sm outline-none focus:border-gv-accent/60 focus:ring-2 focus:ring-gv-accent/20"
          />
        </div>

        <div className="space-y-1.5">
          <label htmlFor="accent_color" className="text-sm font-medium text-gv-text">
            Cor de destaque
          </label>
          <div className="flex items-center gap-3">
            <input
              id="accent_color"
              type="color"
              value={accentColor}
              onChange={(event) => setAccentColor(event.target.value)}
              className="h-10 w-14 cursor-pointer rounded-lg border border-gv-border bg-gv-elevated"
            />
            <input
              type="text"
              value={accentColor}
              onChange={(event) => setAccentColor(event.target.value)}
              aria-label="Código da cor de destaque"
              className="min-w-0 flex-1 rounded-xl border border-gv-border bg-gv-elevated px-3 py-2.5 text-sm outline-none focus:border-gv-accent/60"
            />
          </div>
        </div>

        <fieldset className="space-y-3">
          <legend className="text-sm font-medium text-gv-text">Links sociais</legend>
          {SOCIAL_KEYS.map((key) => (
            <div key={key} className="space-y-1">
              <label htmlFor={`social-${key}`} className="text-xs uppercase tracking-wide text-gv-muted">
                {key}
              </label>
              <input
                id={`social-${key}`}
                type="url"
                placeholder="https://"
                value={socialLinks[key] || ''}
                onChange={(event) =>
                  setSocialLinks((prev) => ({
                    ...prev,
                    [key]: event.target.value,
                  }))
                }
                className="w-full rounded-xl border border-gv-border bg-gv-elevated px-3 py-2.5 text-sm outline-none focus:border-gv-accent/60"
              />
            </div>
          ))}
        </fieldset>

        <fieldset className="space-y-3">
          <legend className="text-sm font-medium text-gv-text">Privacidade</legend>
          {(Object.keys(DEFAULT_PRIVACY_SETTINGS) as Array<keyof Required<PrivacySettings>>).map(
            (key) => (
              <label
                key={key}
                className="flex cursor-pointer items-start justify-between gap-3 rounded-xl border border-gv-border bg-gv-elevated/60 px-3 py-3"
              >
                <span>
                  <span className="block text-sm text-gv-text">
                    {PRIVACY_TOGGLE_LABELS[key]}
                  </span>
                  <span className="mt-0.5 block text-xs text-gv-muted">
                    {PRIVACY_TOGGLE_HINTS[key]}
                  </span>
                </span>
                <input
                  type="checkbox"
                  checked={privacy[key]}
                  onChange={(event) =>
                    setPrivacy((prev) => ({
                      ...prev,
                      [key]: event.target.checked,
                    }))
                  }
                  className="mt-1 h-4 w-4 accent-[var(--gv-accent)]"
                />
              </label>
            ),
          )}
        </fieldset>

        {updateMutation.isError ? (
          <p className="text-sm text-gv-danger" role="alert">
            {getApiErrorMessage(
              updateMutation.error,
              'Não foi possível salvar o perfil.',
            )}
          </p>
        ) : null}

        {savedMessage ? (
          <p className="text-sm text-gv-success" role="status">
            {savedMessage}
          </p>
        ) : null}

        <button
          type="submit"
          disabled={updateMutation.isPending}
          className="rounded-xl bg-gv-accent px-4 py-2.5 text-sm font-semibold text-gv-bg transition hover:brightness-110 disabled:opacity-50"
        >
          {updateMutation.isPending ? 'Salvando...' : 'Salvar alterações'}
        </button>
      </form>
    </div>
  )
}
