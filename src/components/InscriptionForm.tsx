'use client'

import { useLocale, useTranslations } from 'next-intl'
import { useActionState, useEffect, useMemo, useRef, useState } from 'react'
import { soumettreInscription, type EtatFormulaire } from '@/app/(frontend)/actions'
import Image from 'next/image'
import { Link } from '@/i18n/navigation'
import { IconCheck } from './Icons'
import { Button } from './ui/Button'
import { Field, Honeypot, Input, inputClass } from './ui/Field'

export type OptionFormation = {
  slug: string
  titre: string
  image?: string
  /** Durée, modalités, tarif : déjà formatés dans la langue de la page. */
  details: string[]
  sessions: { id: string; libelle: string; complete: boolean }[]
}

export function InscriptionForm({
  formations,
  formationInitiale,
  sessionInitiale,
}: {
  formations: OptionFormation[]
  formationInitiale?: string
  sessionInitiale?: string
}) {
  const t = useTranslations('inscription')
  const locale = useLocale()
  const [etat, action, enCours] = useActionState<EtatFormulaire, FormData>(soumettreInscription, {
    ok: false,
  })
  const v = etat.valeurs ?? {}
  const e = etat.erreurs ?? {}
  const [formation, setFormation] = useState(v.formation || formationInitiale || '')
  // Horodatage d'affichage du formulaire (anti-robot), posé après le chargement.
  const debutRef = useRef<HTMLInputElement>(null)
  useEffect(() => {
    if (debutRef.current) debutRef.current.value = String(Date.now())
  }, [])
  const choisie = useMemo(
    () => formations.find((f) => f.slug === formation),
    [formations, formation],
  )
  const sessions = choisie?.sessions ?? []
  const confirmationRef = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (etat.ok) confirmationRef.current?.focus()
  }, [etat.ok])

  if (etat.ok) {
    return (
      <div
        ref={confirmationRef}
        tabIndex={-1}
        role="status"
        className="rounded-[var(--radius-carte)] bg-green-50 p-6 ring-1 ring-green-200 outline-none sm:p-8"
      >
        <span className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-succes-600 text-white">
          <IconCheck width={24} height={24} />
        </span>
        <h2 className="mt-4 text-2xl font-bold">{t('succesTitre')}</h2>
        <p className="mt-2 text-nuit-800">{t('succes', { reference: etat.reference ?? '' })}</p>
        <p className="mt-3 text-nuit-800">{t('suite')}</p>
        <div className="mt-6 flex flex-wrap gap-3">
          {etat.paiementUrl && (
            <a
              href={etat.paiementUrl}
              className="inline-flex items-center rounded-full bg-iama-600 px-5 py-2.5 font-semibold text-white hover:bg-iama-700"
            >
              {t('payer')}
            </a>
          )}
          <Link
            href="/formations"
            className="inline-flex items-center rounded-full bg-white px-5 py-2.5 font-semibold text-nuit-900 ring-1 ring-nuit-200 hover:bg-nuit-50"
          >
            {t('retourCatalogue')}
          </Link>
        </div>
      </div>
    )
  }

  return (
    <form action={action} noValidate className="relative space-y-6">
      <input type="hidden" name="locale" value={locale} />
      <input ref={debutRef} type="hidden" name="_t" defaultValue="0" />
      <Honeypot />
      {etat.message && (
        <p
          role="alert"
          className="rounded-lg bg-red-50 p-4 text-sm font-medium text-erreur-600 ring-1 ring-red-200"
        >
          {etat.message}
        </p>
      )}

      <fieldset className="grid gap-5 sm:grid-cols-2">
        <legend className="sr-only">{t('choix')}</legend>
        <Field label={t('formation')} name="formation" required error={e.formation}>
          <select
            id="formation"
            name="formation"
            required
            value={formation}
            onChange={(ev) => setFormation(ev.target.value)}
            className={inputClass}
            aria-invalid={e.formation ? true : undefined}
          >
            <option value="">{t('choisirFormation')}</option>
            {formations.map((f) => (
              <option key={f.slug} value={f.slug}>
                {f.titre}
              </option>
            ))}
          </select>
        </Field>
        <Field label={t('session')} name="session" error={e.session}>
          <select
            key={formation}
            id="session"
            name="session"
            defaultValue={v.session ?? sessionInitiale ?? ''}
            className={inputClass}
            aria-invalid={e.session ? true : undefined}
          >
            <option value="">{t('sessionAucune')}</option>
            {sessions.map((s) => (
              <option key={s.id} value={s.id} disabled={s.complete}>
                {s.libelle}
              </option>
            ))}
          </select>
        </Field>
      </fieldset>

      {choisie && (
        <div className="flex items-center gap-4 rounded-xl bg-sable-50 p-4 ring-1 ring-sable-100">
          {choisie.image && (
            <span className="relative hidden h-16 w-24 shrink-0 overflow-hidden rounded-lg bg-nuit-100 sm:block">
              <Image src={choisie.image} alt="" fill sizes="96px" className="object-cover" />
            </span>
          )}
          <div className="min-w-0 text-sm">
            <p className="text-xs font-bold tracking-wide text-nuit-600 uppercase">{t('recap')}</p>
            <p className="mt-0.5 font-semibold text-nuit-950">{choisie.titre}</p>
            {choisie.details.length > 0 && (
              <p className="mt-0.5 text-nuit-700">{choisie.details.join(' · ')}</p>
            )}
            <Link
              href={`/formations/${choisie.slug}`}
              className="mt-1 inline-block font-semibold text-iama-700 hover:underline"
            >
              {t('voirFiche')} →
            </Link>
          </div>
        </div>
      )}

      <fieldset className="grid gap-5 sm:grid-cols-6">
        <legend className="sr-only">{t('identite')}</legend>
        <div className="sm:col-span-2">
          <Field label={t('civilite')} name="civilite">
            <select id="civilite" name="civilite" defaultValue={v.civilite} className={inputClass}>
              <option value="" />
              <option value="M.">M.</option>
              <option value="Mme">Mme</option>
            </select>
          </Field>
        </div>
        <div className="sm:col-span-2">
          <Field label={t('nom')} name="nom" required error={e.nom}>
            <Input
              name="nom"
              required
              autoComplete="family-name"
              defaultValue={v.nom}
              error={e.nom}
            />
          </Field>
        </div>
        <div className="sm:col-span-2">
          <Field label={t('prenom')} name="prenom" required error={e.prenom}>
            <Input
              name="prenom"
              required
              autoComplete="given-name"
              defaultValue={v.prenom}
              error={e.prenom}
            />
          </Field>
        </div>
        <div className="sm:col-span-3">
          <Field label={t('email')} name="email" required error={e.email}>
            <Input
              name="email"
              type="email"
              required
              autoComplete="email"
              defaultValue={v.email}
              error={e.email}
            />
          </Field>
        </div>
        <div className="sm:col-span-3">
          <Field label={t('telephone')} name="telephone" required error={e.telephone}>
            <Input
              name="telephone"
              type="tel"
              required
              autoComplete="tel"
              placeholder="+223 …"
              defaultValue={v.telephone}
              error={e.telephone}
            />
          </Field>
        </div>
        <div className="sm:col-span-3">
          <Field label={t('organisation')} name="organisation">
            <Input name="organisation" autoComplete="organization" defaultValue={v.organisation} />
          </Field>
        </div>
        <div className="sm:col-span-3">
          <Field label={t('fonction')} name="fonction">
            <Input name="fonction" autoComplete="organization-title" defaultValue={v.fonction} />
          </Field>
        </div>
        <div className="sm:col-span-6">
          <Field label={t('message')} name="message">
            <textarea
              id="message"
              name="message"
              rows={4}
              defaultValue={v.message}
              className={inputClass}
            />
          </Field>
        </div>
      </fieldset>

      <div>
        <label className="flex items-start gap-3 text-sm text-nuit-800">
          <input
            type="checkbox"
            name="consentement"
            required
            className="mt-0.5 h-5 w-5 rounded border-nuit-300 accent-iama-600"
            aria-invalid={e.consentement ? true : undefined}
          />
          <span>
            {t('consentement')}{' '}
            <Link
              href="/confidentialite"
              target="_blank"
              className="font-medium text-iama-700 underline"
            >
              <span aria-hidden>↗</span>
              <span className="sr-only">{t('consentementLien')}</span>
            </Link>
          </span>
        </label>
        {e.consentement && (
          <p className="mt-1 text-sm font-medium text-erreur-600">{e.consentement}</p>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-4">
        <Button type="submit" size="lg" disabled={enCours}>
          {enCours ? t('envoi') : t('envoyer')}
        </Button>
        <p className="text-sm text-nuit-600">
          <span className="text-iama-700">*</span> {t('obligatoire')}
        </p>
      </div>
      <p className="text-sm text-nuit-600">{t('paiementPhase2')}</p>
    </form>
  )
}
