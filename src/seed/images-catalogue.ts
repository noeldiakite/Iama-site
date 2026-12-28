/**
 * Varie les photos du catalogue officiel (démo).
 *
 *   pnpm images-catalogue
 *
 * Au premier import, chaque formation a reçu la photo de sa famille (les 10 fiches DGR
 * avaient ainsi la même image). Ce script donne à chaque formation une photo de l'IAMA
 * choisie selon son thème, en piochant dans toutes les photos de l'ancien site.
 *
 * Sans danger sur une base en service : une formation n'est modifiée que si elle a encore
 * la photo de famille de l'import (ou aucune). Une image changée dans le back-office est gardée.
 */
import 'dotenv/config'
import path from 'path'
import { getPayload } from 'payload'
import { fileURLToPath } from 'url'
import config from '../payload.config'
import { PHOTOS_FAMILLE } from './catalogue-officiel'

const dirname = path.dirname(fileURLToPath(import.meta.url))
const ctx = { disableRevalidate: true, disableNotifications: true }
const payload = await getPayload({ config })

/** Photo de chaque formation (fichiers de src/seed/medias, tous issus de l'ancien site de l'IAMA). */
const PHOTO_PAR_FORMATION: Record<string, { fichier: string; alt: string }> = {
  'dgr-fonction-7-1-preparation-expeditions': {
    fichier: 'cbta-marchandises-dangereuses.jpg',
    alt: 'Formation aux marchandises dangereuses à l’IAMA',
  },
  'dgr-fonction-7-2-fret-general': { fichier: 'surete-fret.jpg', alt: 'Stagiaires de l’IAMA' },
  'dgr-fonction-7-3-acceptation': {
    fichier: 'presentation-fret.jpg',
    alt: 'Séance de formation à l’IAMA',
  },
  'dgr-fonction-7-4-manutention-chargement': {
    fichier: 'trafic-asam.jpg',
    alt: 'Salle de formation de l’IAMA',
  },
  'dgr-fonction-7-5-bagages-passagers': {
    fichier: 'agents-enregistrement.jpg',
    alt: 'Promotion d’agents formés à l’IAMA',
  },
  'dgr-fonction-7-6-planification-chargement': {
    fichier: 'trafic-ab-initio.jpg',
    alt: 'Stagiaires devant l’IAMA',
  },
  'dgr-fonction-7-7-equipage-conduite': {
    fichier: 'salle-de-cours.jpg',
    alt: 'Salle de cours de l’IAMA',
  },
  'dgr-fonction-7-8-operations-aeriennes': {
    fichier: 'presentation-en-salle.jpg',
    alt: 'Présentation en salle à l’IAMA',
  },
  'dgr-fonction-7-9-equipage-cabine': {
    fichier: 'comportement-commercial.jpg',
    alt: 'Accueil et relation client',
  },
  'dgr-fonction-7-10-inspection-filtrage': {
    fichier: 'surete-fret.jpg',
    alt: 'Stagiaires de l’IAMA',
  },
  'ahm-gen02-securite-de-base-sgs': {
    fichier: 'gestion-crises.jpg',
    alt: 'Formation de l’encadrement à l’IAMA',
  },
  'ahm-gen03-facteurs-humains': { fichier: 'visite-pca.jpg', alt: 'Intervenants à l’IAMA' },
  'ahm-gen04-securite-aires-de-trafic': {
    fichier: 'guidage-avion.jpg',
    alt: 'Agent de piste sur l’aire de trafic',
  },
  'ahm-gen05-sgs-encadrement': {
    fichier: 'visite-directeur-adjoint.jpg',
    alt: 'Stagiaires de l’IAMA en tenue de piste',
  },
  'agent-de-piste-bagagiste': { fichier: 'trafic-ab-initio.jpg', alt: 'Stagiaires devant l’IAMA' },
  'guidage-avion-gestes-conventionnels': {
    fichier: 'guidage-avion.jpg',
    alt: 'Guidage d’un avion aux gestes conventionnels',
  },
  'depart-aux-casques-fr-an': { fichier: 'salle-de-cours.jpg', alt: 'Salle de cours de l’IAMA' },
  'conduite-engins-de-piste': {
    fichier: 'visite-directeur-adjoint.jpg',
    alt: 'Stagiaires de l’IAMA en tenue de piste',
  },
  'refoulement-et-tractage': {
    fichier: 'batiment-iama.jpg',
    alt: 'Le bâtiment de l’IAMA à l’aéroport de Bamako-Sénou',
  },
  'supervision-chargement-coordination-escale': {
    fichier: 'gestion-crises.jpg',
    alt: 'Formation de l’encadrement à l’IAMA',
  },
  'agent-de-passage-comportement-commercial': {
    fichier: 'comportement-commercial.jpg',
    alt: 'Accueil et relation client',
  },
  'agent-de-trafic': {
    fichier: 'presentation-en-salle.jpg',
    alt: 'Présentation en salle à l’IAMA',
  },
  'agent-de-fret': { fichier: 'presentation-fret.jpg', alt: 'Séance de formation à l’IAMA' },
}

const nomSansExtension = (f: string) => f.replace(/\.[^.]+$/, '')

/** Média existant dont le nom de fichier commence comme `fichier`, sinon téléversé. */
const cache = new Map<string, number>()
const media = async (fichier: string, alt: string) => {
  if (cache.has(fichier)) return cache.get(fichier)!
  const existant = (
    await payload.find({
      collection: 'media',
      where: { filename: { like: nomSansExtension(fichier) } },
      limit: 1,
      depth: 0,
    })
  ).docs[0]
  const id = (existant?.id ??
    (
      await payload.create({
        collection: 'media',
        data: { alt },
        filePath: path.resolve(dirname, 'medias', fichier),
        context: ctx,
      })
    ).id) as number
  cache.set(fichier, id)
  return id
}

// Identifiants des photos de famille posées par le premier import.
const photosFamille = new Set<number>()
for (const fichier of new Set(Object.values(PHOTOS_FAMILLE))) {
  const doc = (
    await payload.find({
      collection: 'media',
      where: { filename: { like: nomSansExtension(fichier) } },
      limit: 1,
      depth: 0,
    })
  ).docs[0]
  if (doc) photosFamille.add(doc.id as number)
}

let modifiees = 0
for (const [slug, photo] of Object.entries(PHOTO_PAR_FORMATION)) {
  const f = (
    await payload.find({
      collection: 'formations',
      where: { slug: { equals: slug } },
      limit: 1,
      depth: 0,
      draft: false,
    })
  ).docs[0]
  if (!f) continue
  const actuelle = typeof f.image === 'object' ? f.image?.id : f.image
  if (actuelle && !photosFamille.has(actuelle as number)) continue
  const id = await media(photo.fichier, photo.alt)
  if (id === actuelle) continue
  await payload.update({ collection: 'formations', id: f.id, data: { image: id }, context: ctx })
  modifiees++
}
payload.logger.info(`Photos du catalogue : ${modifiees} formation(s) mise(s) à jour.`)
process.exit(0)
