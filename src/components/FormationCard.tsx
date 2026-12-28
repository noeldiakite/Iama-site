import { getTranslations } from 'next-intl/server'
import type { Formation } from '@/payload-types'
import { libelleDuree } from '@/lib/duree'
import { FormationCardView } from './FormationCardView'

export async function FormationCard({
  formation,
  locale,
}: {
  formation: Formation
  locale: string
}) {
  const t = await getTranslations('formation')
  return (
    <FormationCardView
      formation={formation}
      locale={locale}
      labels={{
        surDevis: t('surDevis'),
        jours: libelleDuree(formation, t),
        voir: t('enSavoirPlus'),
        type: formation.type ? t(`types.${formation.type}`) : null,
        duree: t('duree'),
        session: t('prochaineSession'),
      }}
    />
  )
}
