#!/usr/bin/env bash
# Construction sur Vercel (démo). Appelé par vercel.json.
# En production Vercel : applique les migrations, importe les contenus si la base est vide
# (pnpm seed ne fait rien si des formations existent déjà), puis construit le site.
# Les déploiements de prévisualisation (branches) ne touchent pas à la base.
set -euo pipefail
export PAYLOAD_DB_PUSH=false

if [ "${VERCEL_ENV:-}" = "production" ]; then
  echo "→ Migrations de la base"
  pnpm payload migrate
  echo "→ Contenus de démonstration (ignoré si déjà présents)"
  pnpm seed
  echo "→ Catalogue officiel de l'IAMA (ajoute seulement les formations absentes)"
  pnpm catalogue
  echo "→ Photos variées du catalogue (seulement celles encore sur la photo de famille)"
  pnpm images-catalogue
fi

pnpm build
