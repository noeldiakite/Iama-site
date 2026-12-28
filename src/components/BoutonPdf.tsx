'use client'

import { IconDownload } from './Icons'
import { buttonClass } from './ui/Button'

/**
 * « Télécharger le PDF » : sans brochure déposée dans le back-office, ouvre l'impression du
 * navigateur (choix « Enregistrer en PDF »), avec une mise en page dédiée (voir globals.css,
 * @media print). Les modules du programme sont dépliés avant l'impression.
 */
export function BoutonPdf({ label }: { label: string }) {
  const imprimer = () => {
    document.querySelectorAll('details').forEach((d) => d.setAttribute('open', ''))
    window.print()
  }
  return (
    <button type="button" onClick={imprimer} className={buttonClass('clair', 'md', 'w-full')}>
      <IconDownload width={16} height={16} /> {label}
    </button>
  )
}
