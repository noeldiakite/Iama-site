import type { Formation, Inscription } from '@/payload-types'

/**
 * Point d'accroche du paiement en ligne (phase 2, hors marché actuel).
 *
 * Phase 1 : l'inscription est une demande ; l'IAMA confirme la place puis encaisse
 * (virement, espèces, mobile money manuel). Le montant est seulement mémorisé.
 *
 * Phase 2 : activer PAIEMENT_ACTIF=true et implémenter `demarrerPaiement` avec
 * l'agrégateur retenu (Orange Money, Moov Money, Wave…). L'action serveur
 * redirigera alors le candidat vers l'adresse renvoyée, et un webhook
 * (/api/paiement/retour, à créer) mettra à jour `inscription.paiement`.
 */
export const paiementActif = () => process.env.PAIEMENT_ACTIF === 'true'

/** Valeurs initiales du groupe « paiement » d'une nouvelle inscription. */
export const paiementInitial = (
  formation: Pick<Formation, 'prix'>,
): NonNullable<Inscription['paiement']> => {
  const montant = formation.prix && formation.prix > 0 ? formation.prix : undefined
  return {
    montant,
    statut: paiementActif() && montant ? 'en-attente' : 'non-requis',
  }
}

/**
 * Démarre le paiement d'une inscription et renvoie l'adresse de la page de
 * paiement de l'agrégateur, ou `null` s'il n'y a rien à payer en ligne.
 * Phase 1 : toujours `null`.
 */
export async function demarrerPaiement(
  _inscription: Pick<Inscription, 'id' | 'reference' | 'paiement'>,
): Promise<string | null> {
  if (!paiementActif()) return null
  // Phase 2 : appel à l'API de l'agrégateur ici.
  return null
}
