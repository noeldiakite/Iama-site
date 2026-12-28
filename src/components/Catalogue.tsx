'use client'

import { useLocale, useTranslations } from 'next-intl'
import { useSearchParams } from 'next/navigation'
import { useMemo, useRef, useState } from 'react'
import type { Domaine, Formation } from '@/payload-types'
import { joursEquivalents, libelleDuree } from '@/lib/duree'
import { sessionsAVenir } from '@/lib/sessions'
import { FormationCardView } from './FormationCardView'
import { IconSearch } from './Icons'
import { inputClass } from './ui/Field'

type Filtres = {
  q: string
  partie: string
  domaine: string
  modalite: string
  duree: string
  periode: string
}
const VIDE: Filtres = { q: '', partie: '', domaine: '', modalite: '', duree: '', periode: '' }
const CLES = Object.keys(VIDE) as (keyof Filtres)[]

/** Valeurs admises pour chaque filtre (les autres sont ignorées si l'adresse est modifiée). */
const PARTIES = ['reglementaire', 'metiers']
/** Formations par page du catalogue (multiple de 3 : grille de 3 colonnes). */
const PAR_PAGE = 9
const MODALITES = ['presentiel', 'distanciel', 'mixte']
const DUREES = ['courte', 'moyenne', 'longue']
const PERIODES = ['mois', 'trimestre', 'toutes']

/**
 * Les filtres sont reflétés dans l'adresse (`?domaine=surete&duree=courte`) :
 * un lien filtré peut être partagé ou mis en favori. Le domaine est désigné par son slug.
 */
const lireAdresse = (params: URLSearchParams, domaines: Domaine[]): Filtres => {
  const get = (k: string, admis?: string[]) => {
    const v = params.get(k)?.trim() ?? ''
    return admis && !admis.includes(v) ? '' : v
  }
  const domaine = domaines.find((d) => d.slug === get('domaine'))
  return {
    q: get('q').slice(0, 100),
    partie: get('partie', PARTIES),
    domaine: domaine ? String(domaine.id) : '',
    modalite: get('modalite', MODALITES),
    duree: get('duree', DUREES),
    periode: get('periode', PERIODES),
  }
}

const ecrireAdresse = (f: Filtres, domaines: Domaine[], page = 1) => {
  const params = new URLSearchParams()
  for (const k of CLES) {
    const v = k === 'domaine' ? domaines.find((d) => String(d.id) === f.domaine)?.slug : f[k]
    if (v) params.set(k, v.trim() || v)
  }
  if (page > 1) params.set('page', String(page))
  const qs = params.toString()
  window.history.replaceState(null, '', `${window.location.pathname}${qs ? `?${qs}` : ''}`)
}

const normaliser = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()

/**
 * Catalogue filtrable (F3). Le filtrage se fait dans le navigateur : la page reste
 * générée à l'avance (rapide) et le catalogue compte quelques dizaines de formations au plus.
 */
type Props = { formations: Formation[]; domaines: Domaine[] }

/** Catalogue initialisé avec les filtres présents dans l'adresse (à placer dans un <Suspense>). */
export function CatalogueDepuisAdresse(props: Props) {
  const searchParams = useSearchParams()
  const page = Math.max(1, Number.parseInt(searchParams.get('page') ?? '1', 10) || 1)
  return (
    <Catalogue {...props} initial={lireAdresse(searchParams, props.domaines)} initialPage={page} />
  )
}

export function Catalogue({
  formations,
  domaines,
  initial = VIDE,
  initialPage = 1,
}: Props & { initial?: Filtres; initialPage?: number }) {
  const t = useTranslations('catalogue')
  const tf = useTranslations('formation')
  const locale = useLocale()
  const [f, setF] = useState<Filtres>(initial)
  const [page, setPage] = useState(initialPage)
  const [maintenant] = useState(() => Date.now())
  const haut = useRef<HTMLDivElement>(null)
  // Un changement de filtre ramène à la première page.
  const appliquer = (suivant: Filtres) => {
    setF(suivant)
    setPage(1)
    ecrireAdresse(suivant, domaines, 1)
  }
  const allerPage = (n: number) => {
    setPage(n)
    ecrireAdresse(f, domaines, n)
    haut.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }
  const set = (k: keyof Filtres) => (e: { target: { value: string } }) =>
    appliquer({ ...f, [k]: e.target.value })

  const resultats = useMemo(() => {
    const q = normaliser(f.q.trim())
    return formations.filter((fo) => {
      if (q) {
        const texte = normaliser(
          [
            fo.titre,
            fo.reference,
            fo.resume,
            fo.public,
            typeof fo.domaine === 'object' ? fo.domaine?.titre : '',
          ].join(' '),
        )
        if (!q.split(/\s+/).every((mot) => texte.includes(mot))) return false
      }
      if (f.partie && fo.partie !== f.partie) return false
      if (f.domaine) {
        const id = typeof fo.domaine === 'object' ? fo.domaine?.id : fo.domaine
        if (String(id) !== f.domaine) return false
      }
      if (f.modalite && !fo.modalites?.includes(f.modalite as 'presentiel')) return false
      if (f.duree) {
        const j = joursEquivalents(fo)
        if (f.duree === 'courte' && !(j >= 1 && j <= 3)) return false
        if (f.duree === 'moyenne' && !(j >= 4 && j <= 5)) return false
        if (f.duree === 'longue' && !(j > 5)) return false
      }
      if (f.periode) {
        const sessions = sessionsAVenir(fo).filter((s) => s.statut === 'ouverte')
        if (!sessions.length) return false
        const horizon = f.periode === 'mois' ? 31 : f.periode === 'trimestre' ? 92 : Infinity
        if (
          !sessions.some(
            (s) => new Date(s.dateDebut).getTime() - maintenant <= horizon * 86_400_000,
          )
        )
          return false
      }
      return true
    })
  }, [formations, f, maintenant])

  const actifs = Object.values(f).some(Boolean)
  // Seuls les domaines qui ont au moins une formation publiée sont proposés dans le filtre.
  const domainesUtilises = useMemo(() => {
    const ids = new Set(
      formations.map((fo) => String(typeof fo.domaine === 'object' ? fo.domaine?.id : fo.domaine)),
    )
    return domaines.filter((d) => ids.has(String(d.id)))
  }, [formations, domaines])
  const nbPages = Math.max(1, Math.ceil(resultats.length / PAR_PAGE))
  const pageCourante = Math.min(page, nbPages)
  const visibles = resultats.slice((pageCourante - 1) * PAR_PAGE, pageCourante * PAR_PAGE)

  return (
    <div className="grid gap-8 lg:grid-cols-12">
      <aside className="lg:col-span-3" aria-label={t('filtres')}>
        <form
          role="search"
          className="space-y-5 rounded-[var(--radius-carte)] bg-white p-5 ring-1 ring-nuit-100 lg:sticky lg:top-24"
          onSubmit={(e) => e.preventDefault()}
        >
          <div>
            <label htmlFor="q" className="mb-1.5 block text-sm font-semibold">
              {t('recherche')}
            </label>
            <div className="relative">
              <IconSearch
                className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-nuit-400"
                width={18}
                height={18}
              />
              <input
                id="q"
                type="search"
                value={f.q}
                onChange={set('q')}
                placeholder={t('recherchePlaceholder')}
                className={`${inputClass} pl-10`}
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-1 lg:gap-5">
            <Select
              id="partie"
              label={t('partie')}
              value={f.partie}
              onChange={set('partie')}
              options={[
                ['', t('toutes')],
                ['reglementaire', tf('parties.reglementaire')],
                ['metiers', tf('parties.metiers')],
              ]}
            />
            <Select
              id="domaine"
              label={t('domaine')}
              value={f.domaine}
              onChange={set('domaine')}
              options={[
                ['', t('tous')],
                ...domainesUtilises.map((d) => [String(d.id), d.titre] as [string, string]),
              ]}
            />
            <Select
              id="modalite"
              label={t('modalite')}
              value={f.modalite}
              onChange={set('modalite')}
              options={[
                ['', t('toutes')],
                ['presentiel', tf('modalitesListe.presentiel')],
                ['distanciel', tf('modalitesListe.distanciel')],
                ['mixte', tf('modalitesListe.mixte')],
              ]}
            />
            <Select
              id="duree"
              label={t('duree')}
              value={f.duree}
              onChange={set('duree')}
              options={[
                ['', t('toutes')],
                ['courte', t('dureeCourte')],
                ['moyenne', t('dureeMoyenne')],
                ['longue', t('dureeLongue')],
              ]}
            />
            <Select
              id="periode"
              label={t('periode')}
              value={f.periode}
              onChange={set('periode')}
              options={[
                ['', t('toutes')],
                ['mois', t('periodeMois')],
                ['trimestre', t('periodeTrimestre')],
                ['toutes', t('periodeAvecSession')],
              ]}
            />
          </div>
          {actifs && (
            <button
              type="button"
              onClick={() => appliquer(VIDE)}
              className="text-sm font-semibold text-iama-700 hover:underline"
            >
              {t('reinitialiser')}
            </button>
          )}
        </form>
      </aside>

      <div className="scroll-mt-24 lg:col-span-9" ref={haut}>
        <p className="mb-5 text-sm font-medium text-nuit-700" role="status" aria-live="polite">
          {t('resultats', { count: resultats.length })}
        </p>
        {resultats.length === 0 ? (
          <div className="rounded-[var(--radius-carte)] bg-white p-10 text-center text-nuit-700 ring-1 ring-nuit-100">
            <p>{t('aucun')}</p>
            <button
              type="button"
              onClick={() => appliquer(VIDE)}
              className="mt-4 text-sm font-semibold text-iama-700 hover:underline"
            >
              {t('voirTout')}
            </button>
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
            {visibles.map((fo) => (
              <FormationCardView
                key={fo.id}
                formation={fo}
                locale={locale}
                labels={{
                  surDevis: tf('surDevis'),
                  jours: libelleDuree(fo, tf),
                  voir: tf('enSavoirPlus'),
                  type: fo.type ? tf(`types.${fo.type}`) : null,
                  duree: tf('duree'),
                  session: tf('prochaineSession'),
                }}
              />
            ))}
          </div>
        )}
        {nbPages > 1 && (
          <nav
            aria-label={t('pagination')}
            className="mt-10 flex flex-wrap items-center justify-center gap-2"
          >
            <BoutonPage
              onClick={() => allerPage(pageCourante - 1)}
              disabled={pageCourante === 1}
              label={t('pagePrecedente')}
            >
              ←
            </BoutonPage>
            {Array.from({ length: nbPages }, (_, i) => i + 1).map((n) => (
              <BoutonPage
                key={n}
                onClick={() => allerPage(n)}
                actif={n === pageCourante}
                label={t('pageNumero', { n })}
              >
                {n}
              </BoutonPage>
            ))}
            <BoutonPage
              onClick={() => allerPage(pageCourante + 1)}
              disabled={pageCourante === nbPages}
              label={t('pageSuivante')}
            >
              →
            </BoutonPage>
          </nav>
        )}
      </div>
    </div>
  )
}

function BoutonPage({
  onClick,
  disabled,
  actif,
  label,
  children,
}: {
  onClick: () => void
  disabled?: boolean
  actif?: boolean
  label: string
  children: React.ReactNode
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      aria-current={actif ? 'page' : undefined}
      className={`inline-flex h-10 min-w-10 items-center justify-center rounded-lg px-3 text-sm font-semibold ring-1 transition disabled:cursor-not-allowed disabled:opacity-40 ${
        actif
          ? 'bg-iama-600 text-white ring-iama-600'
          : 'bg-white text-nuit-900 ring-nuit-200 hover:bg-nuit-50'
      }`}
    >
      {children}
    </button>
  )
}

function Select({
  id,
  label,
  value,
  onChange,
  options,
}: {
  id: string
  label: string
  value: string
  onChange: (e: { target: { value: string } }) => void
  options: [string, string][]
}) {
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-semibold">
        {label}
      </label>
      <select id={id} value={value} onChange={onChange} className={inputClass}>
        {options.map(([v, l]) => (
          <option key={v} value={v}>
            {l}
          </option>
        ))}
      </select>
    </div>
  )
}
