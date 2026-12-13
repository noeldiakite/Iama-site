import type { Metadata } from 'next'
import { getTranslations, setRequestLocale } from 'next-intl/server'
import { Suspense } from 'react'
import { Catalogue, CatalogueDepuisAdresse } from '@/components/Catalogue'
import { Container } from '@/components/ui/Container'
import { PageHeader } from '@/components/ui/PageHeader'
import type { Locale } from '@/i18n/routing'
import { getDomaines, getFormations } from '@/lib/queries'
import { SITE_URL, alternates } from '@/lib/seo'

export const revalidate = 600

type Props = { params: Promise<{ locale: Locale }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: 'catalogue' })
  return {
    title: t('titre'),
    description: t('intro'),
    alternates: alternates(locale, '/formations'),
  }
}

export default async function CataloguePage({ params }: Props) {
  const { locale } = await params
  setRequestLocale(locale)
  const t = await getTranslations()
  const [formations, domaines] = await Promise.all([getFormations(locale), getDomaines(locale)])

  // Données structurées schema.org (F10) : la liste des formations, chacune décrite comme un cours.
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: t('catalogue.titre'),
    numberOfItems: formations.length,
    itemListElement: formations.map((f, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      item: {
        '@type': 'Course',
        name: f.titre,
        description: f.resume ?? undefined,
        url: `${SITE_URL}/${locale}/formations/${f.slug}`,
        inLanguage: locale,
        provider: {
          '@type': 'EducationalOrganization',
          name: 'IAMA — Institut Africain des Métiers de l’Aérien',
          sameAs: SITE_URL,
        },
      },
    })),
  }

  return (
    <>
      <script
        type="application/ld+json"
        // Échappement de « < » : le contenu provient du back-office.
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }}
      />
      <PageHeader
        titre={t('catalogue.titre')}
        intro={t('catalogue.intro')}
        crumbs={[{ label: t('commun.accueil'), href: '/' }, { label: t('nav.formations') }]}
      />
      <section className="bg-sable-50 py-12">
        <Container>
          {/* Suspense : le catalogue lit les filtres dans l'adresse (?domaine=…), la page reste statique. */}
          <Suspense fallback={<Catalogue formations={formations} domaines={domaines} />}>
            <CatalogueDepuisAdresse formations={formations} domaines={domaines} />
          </Suspense>
        </Container>
      </section>
    </>
  )
}
