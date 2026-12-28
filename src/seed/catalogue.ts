/**
 * Import du catalogue officiel de l'IAMA (src/seed/catalogue-officiel.ts).
 *
 *   pnpm catalogue
 *
 * Sans danger sur une base en service : ne crée que les domaines et formations absents
 * (repérés par leur slug) et ne modifie jamais une formation existante, pour ne pas écraser
 * ce qui a été corrigé dans le back-office. Lancé à chaque mise en production de la démo.
 *
 * Au premier import seulement, les 8 formations provisoires reprises de l'ancien site passent
 * en brouillon : elles restent dans le back-office et peuvent être republiées d'un clic.
 */
import 'dotenv/config'
import path from 'path'
import { getPayload } from 'payload'
import { fileURLToPath } from 'url'
import config from '../payload.config'
import { catalogueOfficiel, domainesOfficiels } from './catalogue-officiel'
import { formations as formationsProvisoires } from './donnees'

const dirname = path.dirname(fileURLToPath(import.meta.url))
const ctx = { disableRevalidate: true, disableNotifications: true }
const payload = await getPayload({ config })

/** Photo d'illustration par domaine, choisie parmi les photos de l'IAMA déjà sur le site. */
const PHOTOS: Record<string, string> = {
  dgr: 'cbta-marchandises-dangereuses.jpg',
  'securite-sgs': 'gestion-crises.jpg',
  piste: 'guidage-avion.jpg',
  passage: 'comportement-commercial.jpg',
  trafic: 'trafic-ab-initio.jpg',
  'fret-metiers': 'presentation-fret.jpg',
}

/** Formations mises en avant sur l'accueil (une par famille ; modifiable dans le back-office). */
const VEDETTES = new Set([
  'dgr-fonction-7-3-acceptation',
  'ahm-gen04-securite-aires-de-trafic',
  'guidage-avion-gestes-conventionnels',
  'agent-de-passage-comportement-commercial',
  'agent-de-trafic',
  'agent-de-fret',
])

const photos = new Map<string, number>()
const photo = async (fichier: string) => {
  if (photos.has(fichier)) return photos.get(fichier)!
  const base = fichier.replace(/\.[^.]+$/, '')
  const existante = (
    await payload.find({
      collection: 'media',
      where: { filename: { like: base } },
      limit: 1,
      depth: 0,
    })
  ).docs[0]
  const id =
    existante?.id ??
    (
      await payload.create({
        collection: 'media',
        data: { alt: '' },
        filePath: path.resolve(dirname, 'medias', fichier),
        context: ctx,
      })
    ).id
  photos.set(fichier, id as number)
  return id as number
}

// --- Domaines ---
const idDomaine: Record<string, number> = {}
for (const d of domainesOfficiels) {
  const existant = (
    await payload.find({
      collection: 'domaines',
      where: { slug: { equals: d.cle } },
      limit: 1,
      depth: 0,
    })
  ).docs[0]
  idDomaine[d.cle] = (existant?.id ??
    (
      await payload.create({
        collection: 'domaines',
        locale: 'fr',
        data: { titre: d.titre, ordre: d.ordre, slug: d.cle },
        context: ctx,
      })
    ).id) as number
}

// --- Formations ---
let creees = 0
for (const f of catalogueOfficiel) {
  const existe = await payload.count({
    collection: 'formations',
    where: { slug: { equals: f.slug } },
  })
  if (existe.totalDocs > 0) continue
  await payload.create({
    collection: 'formations',
    locale: 'fr',
    context: ctx,
    data: {
      _status: 'published',
      slug: f.slug,
      titre: f.titre,
      reference: f.reference,
      resume: f.resume,
      partie: f.partie,
      domaine: idDomaine[f.domaine],
      image: PHOTOS[f.domaine] ? await photo(PHOTOS[f.domaine]) : undefined,
      // Les documents ne distinguent pas initiale / recyclage : type laissé vide.
      type: null,
      modalites: ['presentiel'],
      dureeHeures: f.dureeHeures,
      dureeJours: f.dureeJours,
      public: f.public,
      prerequis: f.prerequis,
      // Puces : le « ; » de fin de ligne des documents Word est retiré.
      objectifs: f.objectifs.map((o) => ({ texte: o.replace(/\s*[;.]\s*$/, '') })),
      modules: f.modules,
      methodes: f.methodes,
      evaluation: f.evaluation,
      certificat: f.certificat,
      validite: f.validite,
      recyclage: f.recyclage,
      referenceReglementaire: f.referenceReglementaire,
      aCompleter: f.aCompleter.map((l) => `- ${l}`).join('\n') || undefined,
      ordre: f.ordre,
      enVedette: VEDETTES.has(f.slug),
    },
  })
  creees++
}
payload.logger.info(`Catalogue officiel : ${creees} formation(s) créée(s).`)

// --- Premier import : formations provisoires de l'ancien site en brouillon ---
if (creees === catalogueOfficiel.length) {
  const { docs } = await payload.find({
    collection: 'formations',
    where: { slug: { in: formationsProvisoires.map((f) => f.slug) } },
    limit: 100,
    depth: 0,
  })
  for (const doc of docs)
    await payload.update({
      collection: 'formations',
      id: doc.id,
      data: { _status: 'draft' },
      context: ctx,
    })
  payload.logger.info(`${docs.length} formation(s) provisoire(s) passée(s) en brouillon.`)
}

process.exit(0)
