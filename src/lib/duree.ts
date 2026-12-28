import type { Formation } from '@/payload-types'

type Traduire = (cle: 'jours' | 'heures', valeurs: { count: number }) => string

/** Libellé de durée : « 5 jours · 35 h », « 8 h » ou « 15 jours » selon ce qui est saisi. */
export const libelleDuree = (f: Pick<Formation, 'dureeJours' | 'dureeHeures'>, t: Traduire) =>
  [
    f.dureeJours ? t('jours', { count: f.dureeJours }) : null,
    f.dureeHeures ? t('heures', { count: f.dureeHeures }) : null,
  ]
    .filter(Boolean)
    .join(' · ') || null

/** Durée en jours pour le filtre du catalogue ; une durée en heures compte 7 h par jour. */
export const joursEquivalents = (f: Pick<Formation, 'dureeJours' | 'dureeHeures'>) =>
  f.dureeJours ?? (f.dureeHeures ? Math.ceil(f.dureeHeures / 7) : 0)
