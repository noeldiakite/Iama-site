import type { Metadata } from 'next'
import { routing } from '@/i18n/routing'
import { SERVER_URL } from '@/lib/server-url'

export const SITE_URL = SERVER_URL || 'http://localhost:3000'

/** Balises hreflang (F10) et adresse canonique pour un chemin sans préfixe de langue. */
export const alternates = (locale: string, path = ''): Metadata['alternates'] => ({
  canonical: `${SITE_URL}/${locale}${path}`,
  languages: Object.fromEntries([
    ...routing.locales.map((l) => [l, `${SITE_URL}/${l}${path}`]),
    ['x-default', `${SITE_URL}/${routing.defaultLocale}${path}`],
  ]),
})

/**
 * La préproduction ne doit pas être indexée par les moteurs de recherche.
 * Sur Vercel (démo), non indexé par défaut tant que SITE_ENV ne vaut pas « prod ».
 */
export const isPreprod =
  process.env.SITE_ENV === 'preprod' || (Boolean(process.env.VERCEL) && process.env.SITE_ENV !== 'prod')
