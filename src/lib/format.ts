export const formatPrix = (prix: number | null | undefined, locale: string): string | null => {
  if (prix === null || prix === undefined || prix <= 0) return null
  return `${new Intl.NumberFormat(locale === 'en' ? 'en-US' : 'fr-FR').format(prix)} FCFA`
}

export const formatDate = (
  date: string | null | undefined,
  locale: string,
  opts?: Intl.DateTimeFormatOptions,
) => {
  if (!date) return ''
  return new Intl.DateTimeFormat(locale === 'en' ? 'en-GB' : 'fr-FR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'Africa/Bamako',
    ...opts,
  }).format(new Date(date))
}

/**
 * Période d'une session, sans répéter ce qui est commun :
 * « 15 – 19 févr. 2027 », « 28 févr. → 3 mars 2027 », « 29 déc. 2026 → 2 janv. 2027 ».
 */
export const formatPeriode = (debut: string, fin: string | null | undefined, locale: string) => {
  const court = { day: 'numeric', month: 'short', year: 'numeric' } as const
  if (!fin || fin.slice(0, 10) === debut.slice(0, 10)) return formatDate(debut, locale, court)
  const [d, f] = [new Date(debut), new Date(fin)]
  const memeAnnee = d.getUTCFullYear() === f.getUTCFullYear()
  const memeMois = memeAnnee && d.getUTCMonth() === f.getUTCMonth()
  if (memeMois)
    return `${formatDate(debut, locale, { day: 'numeric', month: undefined, year: undefined })} – ${formatDate(fin, locale, court)}`
  const sansAnnee = { day: 'numeric', month: 'short', year: undefined } as const
  return `${formatDate(debut, locale, memeAnnee ? sansAnnee : court)} → ${formatDate(fin, locale, court)}`
}
