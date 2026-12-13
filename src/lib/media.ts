import type { Media } from '@/payload-types'

export type MaybeMedia = number | Media | null | undefined

export const asMedia = (m: MaybeMedia): Media | null => (m && typeof m === 'object' ? m : null)

/**
 * Payload préfixe les URL des fichiers par `serverURL` (NEXT_PUBLIC_SERVER_URL).
 * On les ramène à un chemin relatif : next/image n'accepte que les chemins locaux
 * déclarés dans next.config.ts, et l'image est servie par le même serveur.
 */
const relative = (url: string): string => {
  if (!/^https?:\/\//.test(url)) return url
  try {
    const u = new URL(url)
    return u.pathname.startsWith('/api/media/') ? `${u.pathname}${u.search}` : url
  } catch {
    return url
  }
}

export const mediaUrl = (m: MaybeMedia, size?: 'vignette' | 'carte' | 'large'): string | null => {
  const media = asMedia(m)
  if (!media) return null
  const url = (size && media.sizes?.[size]?.url) || media.url || null
  return url ? relative(url) : null
}
