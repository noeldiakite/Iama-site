/**
 * Adresse publique du site, sans barre finale.
 * NEXT_PUBLIC_SERVER_URL si elle est renseignée ; sinon, sur Vercel (démo), l'adresse
 * de production fournie automatiquement par Vercel (ex. iama-site.vercel.app).
 */
export const SERVER_URL =
  process.env.NEXT_PUBLIC_SERVER_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : '')
