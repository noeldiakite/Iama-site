/**
 * Catalogue officiel des formations de l'IAMA, transmis par M. NIANG le 14/12/2026
 * (documents « Catalogue à afficher : formations réglementaires », « … : formations métiers »,
 * « Catalogue de syllabus des formations réglementaires » et « Fiche syllabus type »).
 *
 * Règle : rien n'est inventé. Une information absente des documents reste vide, et figure
 * dans `aCompleter` (note interne visible seulement dans le back-office).
 * Textes en français seulement : la version anglaise affiche le français en attendant la
 * traduction (étape « version anglaise »).
 */

export type Module = { titre: string; contenu?: string }

export type FormationOfficielle = {
  slug: string
  partie: 'reglementaire' | 'metiers'
  domaine: string
  ordre: number
  reference?: string
  titre: string
  resume?: string
  dureeHeures?: number
  dureeJours?: number
  validite?: string
  recyclage?: string
  public?: string
  prerequis?: string
  objectifs: string[]
  modules: Module[]
  methodes?: string
  evaluation?: string
  certificat?: string
  referenceReglementaire?: string
  aCompleter: string[]
}

export const domainesOfficiels: { cle: string; titre: string; ordre: number }[] = [
  { cle: 'dgr', titre: 'Marchandises dangereuses (DGR)', ordre: 10 },
  { cle: 'securite-sgs', titre: 'Sécurité, facteurs humains et SGS', ordre: 11 },
  { cle: 'piste', titre: 'Piste', ordre: 12 },
  { cle: 'passage', titre: 'Passage', ordre: 13 },
  { cle: 'trafic', titre: 'Trafic', ordre: 14 },
  { cle: 'fret-metiers', titre: 'Fret', ordre: 15 },
]

/** Photo d'illustration par domaine posée au premier import (photos de l'IAMA déjà sur le site). */
export const PHOTOS_FAMILLE: Record<string, string> = {
  dgr: 'cbta-marchandises-dangereuses.jpg',
  'securite-sgs': 'gestion-crises.jpg',
  piste: 'guidage-avion.jpg',
  passage: 'comportement-commercial.jpg',
  trafic: 'trafic-ab-initio.jpg',
  'fret-metiers': 'presentation-fret.jpg',
}

// --- Bloc commun aux pages DGR (catalogue de syllabus réglementaires) ---
const DGR_MODULE_0: Module = {
  titre: 'Module 0 : notions de base',
  contenu:
    'Champ d’application, restrictions, rôles et responsabilités, classes de danger, marques et étiquettes, procédures d’urgence.',
}
const DGR_MODULE_7: Module = {
  titre: 'Module 7 : signalement',
  contenu: 'Signalement des accidents, incidents et marchandises non ou mal déclarées.',
}
const DGR_A_COMPLETER = [
  'Confirmer le seuil de réussite de 80 % (repris des fiches métiers selon le document).',
  'Langue(s) de la formation.',
  'Format : présentiel à Bamako par défaut, à confirmer.',
  'Prix, ou « Sur devis ».',
]
const dgr = (
  n: number,
  f: Omit<
    FormationOfficielle,
    | 'partie'
    | 'domaine'
    | 'ordre'
    | 'reference'
    | 'validite'
    | 'recyclage'
    | 'prerequis'
    | 'methodes'
    | 'evaluation'
    | 'certificat'
    | 'referenceReglementaire'
  >,
): FormationOfficielle => ({
  partie: 'reglementaire',
  domaine: 'dgr',
  ordre: 100 + n,
  reference: `DGR fonction 7.${n}`,
  validite: '24 mois',
  recyclage: 'Dans les 24 mois',
  prerequis: 'Aucun en formation initiale ; certificat DGR en cours de validité pour le recyclage.',
  methodes: 'Exposés, études de cas et exercices pratiques tirés de l’exploitation.',
  evaluation: 'Test écrit et mise en situation, 80 % de réussite exigés.',
  certificat: 'Certificat IAMA mentionnant la fonction.',
  referenceReglementaire:
    'Réglementation IATA pour le transport des marchandises dangereuses (DGR), 68e édition, applicable au 1er janvier 2027.',
  ...f,
  aCompleter: [...f.aCompleter, ...DGR_A_COMPLETER],
})

// --- Bloc commun aux pages métiers (catalogue métiers) ---
const METIERS_A_COMPLETER = [
  'Le document précise que le détail des modules est « une proposition à comparer à votre manuel » : programme à valider avec l’AHM en vigueur.',
  'Référence : « AHM, édition en vigueur » dans le bloc commun, alors que le document cite ailleurs l’AHM 1110, 46e édition 2026 : préciser l’édition à afficher.',
  'Langue(s) de la formation.',
  'Format : présentiel à Bamako par défaut, à confirmer.',
  'Prix, ou « Sur devis ».',
]
const metier = (
  ordre: number,
  domaine: string,
  f: Omit<
    FormationOfficielle,
    | 'partie'
    | 'domaine'
    | 'ordre'
    | 'methodes'
    | 'evaluation'
    | 'certificat'
    | 'recyclage'
    | 'referenceReglementaire'
  > &
    Partial<Pick<FormationOfficielle, 'referenceReglementaire' | 'methodes' | 'recyclage'>>,
): FormationOfficielle => ({
  partie: 'metiers',
  domaine,
  ordre: 300 + ordre,
  methodes: 'Théorie en salle, puis pratique encadrée pour les métiers de piste.',
  evaluation:
    'Test écrit : 80 % de bonnes réponses. Fiche de compétences pratiques : 80 % de points positifs.',
  certificat: 'Attestation IAMA.',
  recyclage: '36 mois au maximum',
  referenceReglementaire: 'IATA Airport Handling Manual (AHM), édition en vigueur.',
  ...f,
  aCompleter: [...f.aCompleter, ...METIERS_A_COMPLETER],
})

export const catalogueOfficiel: FormationOfficielle[] = [
  // ===================== Formations réglementaires : DGR =====================
  dgr(1, {
    slug: 'dgr-fonction-7-1-preparation-expeditions',
    titre: 'Préparation des expéditions de marchandises dangereuses',
    resume:
      'Sachez classer, emballer et documenter un envoi conforme, accepté dès la première présentation.',
    dureeHeures: 21,
    public: 'Expéditeurs, emballeurs, transitaires.',
    objectifs: [
      'classer une matière ou un objet et trouver sa désignation officielle ;',
      'choisir et appliquer l’instruction d’emballage ;',
      'marquer et étiqueter le colis ;',
      'remplir la déclaration de l’expéditeur.',
    ],
    modules: [
      DGR_MODULE_0,
      {
        titre: 'Module 1 : classification',
        contenu:
          'Critères des neuf classes, groupe d’emballage, désignation, dispositions particulières.',
      },
      {
        titre: 'Module 2 : préparation',
        contenu:
          'Emballage, quantités limitées et exceptées, suremballage, marquage, étiquetage, documentation.',
      },
      DGR_MODULE_7,
    ],
    aCompleter: [
      'Durée : 21 heures dans le catalogue à afficher, « À renseigner » dans le catalogue de syllabus. 21 h retenues, à confirmer.',
    ],
  }),
  dgr(2, {
    slug: 'dgr-fonction-7-2-fret-general',
    titre: 'Traitement ou acceptation des marchandises présentées comme fret général',
    resume: 'Apprenez à repérer la marchandise dangereuse que personne n’a déclarée.',
    dureeHeures: 8,
    public: 'Agents d’acceptation du fret et du courrier ordinaires.',
    objectifs: [
      'reconnaître les indices d’une marchandise dangereuse cachée ;',
      'contrôler les documents et les colis ;',
      'arrêter l’envoi et le signaler.',
    ],
    modules: [
      DGR_MODULE_0,
      {
        titre: 'Module 3.4 : indices',
        contenu: 'Indices dans la documentation, indices sur les colis.',
      },
      DGR_MODULE_7,
    ],
    aCompleter: [
      'Durée : 8 heures dans le catalogue à afficher, « À renseigner » dans le catalogue de syllabus. À confirmer.',
    ],
  }),
  dgr(3, {
    slug: 'dgr-fonction-7-3-acceptation',
    titre: 'Acceptation des expéditions de marchandises dangereuses',
    resume: 'Devenez l’agent qui décide, liste de contrôle en main, si l’envoi part ou non.',
    dureeHeures: 35,
    public: 'Agents d’acceptation du fret, exploitants, assistants en escale.',
    objectifs: [
      'vérifier la déclaration de l’expéditeur et les documents joints ;',
      'inspecter marques, étiquettes, emballage et état du colis ;',
      'appliquer les divergences des États et des exploitants ;',
      'remplir la liste de contrôle et refuser un envoi non conforme.',
    ],
    modules: [
      DGR_MODULE_0,
      { titre: 'Module 3.1 : examen des documents' },
      { titre: 'Module 3.2 : examen des colis' },
      { titre: 'Module 3.3 : procédure d’acceptation et conservation des documents' },
      DGR_MODULE_7,
    ],
    aCompleter: [
      'Durée : 35 heures dans le catalogue à afficher, « À renseigner » dans le catalogue de syllabus. À confirmer.',
    ],
  }),
  dgr(4, {
    slug: 'dgr-fonction-7-4-manutention-chargement',
    titre: 'Manutention, chargement et déchargement du fret à l’entrepôt et à l’avion',
    resume:
      'Manipulez, séparez et arrimez les marchandises dangereuses sans mettre le vol en danger.',
    dureeHeures: 8,
    public: 'Magasiniers, agents de piste, chargeurs, superviseurs.',
    objectifs: [
      'entreposer et séparer les colis incompatibles ;',
      'détecter un dommage, une fuite ou un colis suspect ;',
      'charger et arrimer selon les règles ;',
      'comparer le chargement à la NOTOC.',
    ],
    modules: [
      DGR_MODULE_0,
      {
        titre: 'Module 4',
        contenu:
          'Entreposage, séparation, contrôle des colis, étiquetage des unités de chargement.',
      },
      { titre: 'Module 6.1', contenu: 'Chargement de l’avion, vérification de la NOTOC.' },
      { titre: 'Module 6.3', contenu: 'Déchargement, contrôles à l’arrivée.' },
      DGR_MODULE_7,
    ],
    aCompleter: [],
  }),
  dgr(5, {
    slug: 'dgr-fonction-7-5-bagages-passagers',
    titre:
      'Acceptation des bagages des passagers et de l’équipage et contact direct avec les passagers à l’aéroport',
    resume: 'Sachez dire oui, non ou « avec l’accord de la compagnie » devant chaque bagage.',
    dureeHeures: 8,
    public: 'Agents d’enregistrement et d’embarquement, agents litiges, agents de comptoir.',
    objectifs: [
      'interroger le passager et repérer l’objet interdit ;',
      'distinguer les objets permis, interdits et soumis à approbation ;',
      'appliquer les règles sur les batteries, les batteries externes et les aides à la mobilité ;',
      'informer le commandant de bord quand c’est exigé.',
    ],
    modules: [
      DGR_MODULE_0,
      {
        titre: 'Module 5.1',
        contenu: 'Contrôle des bagages, objets interdits, approbations de l’exploitant.',
      },
      { titre: 'Module 5.2', contenu: 'Acceptation des bagages des passagers et de l’équipage.' },
      {
        titre: 'Nouveautés 2027',
        contenu:
          'Batteries externes limitées à deux par personne et à 100 Wh, tableaux 2.3.A, 2.3.B et 2.3.C (changements de la 68e édition).',
      },
      DGR_MODULE_7,
    ],
    aCompleter: [
      'Durée : 8 heures dans le catalogue à afficher, « À renseigner » dans le catalogue de syllabus. À confirmer.',
    ],
  }),
  dgr(6, {
    slug: 'dgr-fonction-7-6-planification-chargement',
    titre: 'Planification du chargement des aéronefs',
    resume:
      'Placez chaque marchandise dangereuse au bon endroit et informez l’équipage sans erreur.',
    dureeHeures: 8,
    public: 'Agents de trafic, planificateurs de chargement.',
    objectifs: [
      'appliquer les restrictions de séparation entre compartiments ;',
      'établir une NOTOC complète ;',
      'vérifier sa concordance avec le plan de chargement ;',
      'transmettre l’information à l’équipage et aux opérations.',
    ],
    modules: [
      DGR_MODULE_0,
      { titre: 'Module 4.1', contenu: 'Planification, restrictions de chargement.' },
      { titre: 'Module 4.3', contenu: 'Établissement et transmission de la NOTOC.' },
      { titre: 'Module 6.1.6', contenu: 'Information du commandant et du régulateur de vols.' },
      DGR_MODULE_7,
    ],
    aCompleter: [
      'Durée : « 8 heure » dans le catalogue à afficher, « À renseigner » dans le catalogue de syllabus. 8 h retenues, à confirmer.',
      'La fiche 7.6 figure deux fois dans le catalogue de syllabus (texte identique) : une seule page créée.',
    ],
  }),
  dgr(7, {
    slug: 'dgr-fonction-7-7-equipage-conduite',
    titre: 'Équipage de conduite (Flight Crew)',
    resume: 'Gérez une marchandise dangereuse à bord, de la NOTOC jusqu’à l’urgence en vol.',
    dureeHeures: 8,
    public: 'Pilotes, commandants de bord, officiers pilotes de ligne.',
    objectifs: [
      'reconnaître les objets interdits dans les bagages des passagers et de l’équipage ;',
      'lire et vérifier la NOTOC avant le vol ;',
      'appliquer les procédures d’urgence en vol ;',
      'informer l’exploitant, le contrôle aérien et les services d’urgence.',
    ],
    modules: [
      DGR_MODULE_0,
      { titre: 'Module 6.2.1', contenu: 'Objets non permis dans les bagages.' },
      { titre: 'Module 6.2.2', contenu: 'Interprétation de la NOTOC.' },
      { titre: 'Module 6.2.3', contenu: 'Procédures d’urgence en vol.' },
      {
        titre: 'Modules 6.2.4 et 6.2.5',
        contenu: 'Information de l’exploitant, du contrôle aérien et des services d’urgence.',
      },
      DGR_MODULE_7,
    ],
    aCompleter: [
      'Durée et validité : vides dans le catalogue de syllabus, 8 heures et 24 mois dans le catalogue à afficher. À confirmer.',
    ],
  }),
  dgr(8, {
    slug: 'dgr-fonction-7-8-operations-aeriennes',
    titre:
      'Agents d’opérations aériennes et régulateurs de vols (Flight Operations Officers and Flight Dispatchers)',
    resume:
      'Préparez le vol et soutenez l’équipage quand une marchandise dangereuse pose problème.',
    dureeHeures: 8,
    public:
      'Agents des opérations, régulateurs de vols, agents du centre de contrôle des opérations.',
    objectifs: [
      'exploiter la NOTOC dans la préparation du vol ;',
      'connaître les objets interdits dans les bagages ;',
      'accompagner l’équipage lors d’une urgence en vol ;',
      'transmettre l’information au contrôle aérien et aux services d’urgence.',
    ],
    modules: [
      DGR_MODULE_0,
      { titre: 'Module 6.2.1', contenu: 'Objets non permis dans les bagages.' },
      { titre: 'Module 6.2.2', contenu: 'NOTOC et préparation du vol.' },
      { titre: 'Module 6.2.3', contenu: 'Procédures d’urgence.' },
      {
        titre: 'Modules 6.2.4 et 6.2.5',
        contenu: 'Information de l’exploitant, du contrôle aérien et des services d’urgence.',
      },
    ],
    aCompleter: [
      'Durée et validité : vides dans le catalogue de syllabus, 8 heures et 24 mois dans le catalogue à afficher. À confirmer.',
      'Le programme 7.8 ne contient pas le module 7 (signalement), alors que le bloc commun le dit « présent dans chaque programme » : l’ajouter ?',
    ],
  }),
  dgr(9, {
    slug: 'dgr-fonction-7-9-equipage-cabine',
    titre: 'Équipage de cabine (Cabin Crew)',
    resume: 'Repérez l’objet à risque en cabine et réagissez vite à un incident.',
    dureeHeures: 8,
    public: 'Hôtesses et stewards, chefs de cabine.',
    objectifs: [
      'appliquer les règles de la compagnie sur les bagages en cabine ;',
      'repérer les objets interdits ou soumis à approbation ;',
      'traiter un incendie de batterie lithium ou une fuite en cabine ;',
      'signaler l’incident.',
    ],
    modules: [
      DGR_MODULE_0,
      { titre: 'Module 5.2', contenu: 'Acceptation des bagages, règles de l’exploitant.' },
      { titre: 'Module 6.2.1', contenu: 'Objets non permis dans les bagages.' },
      { titre: 'Module 6.2.3', contenu: 'Procédures d’urgence en cabine.' },
      {
        titre: 'Nouveautés 2027',
        contenu: 'Batteries externes limitées à deux par personne et à 100 Wh.',
      },
      DGR_MODULE_7,
    ],
    aCompleter: [
      'Durée et validité : vides dans le catalogue de syllabus, 8 heures et 24 mois dans le catalogue à afficher. À confirmer.',
    ],
  }),
  dgr(10, {
    slug: 'dgr-fonction-7-10-inspection-filtrage',
    titre:
      'Inspection-filtrage des passagers, de l’équipage, des bagages, du fret et de la poste (Screening of Passengers and Crew and their Baggage, Cargo and Mail)',
    resume: 'Détectez à l’inspection la marchandise dangereuse que personne n’a déclarée.',
    dureeHeures: 8,
    public: 'Agents de sûreté, opérateurs d’imagerie, agents d’inspection filtrage.',
    objectifs: [
      'reconnaître les indices d’une marchandise dangereuse cachée dans le fret et le courrier ;',
      'repérer les objets interdits dans les bagages ;',
      'appliquer les règles d’approbation de l’exploitant ;',
      'signaler la découverte.',
    ],
    modules: [
      DGR_MODULE_0,
      { titre: 'Module 3.4', contenu: 'Indices dans les documents et sur les colis.' },
      {
        titre: 'Module 5.1',
        contenu: 'Contrôle des bagages, objets interdits, approbations.',
      },
      DGR_MODULE_7,
    ],
    aCompleter: [
      'Durée et validité : vides dans le catalogue de syllabus, 8 heures et 24 mois dans le catalogue à afficher. À confirmer.',
    ],
  }),

  // ============ Formations réglementaires : sécurité, facteurs humains, SGS (AHM 1110 GEN) ============
  {
    slug: 'ahm-gen02-securite-de-base-sgs',
    partie: 'reglementaire',
    domaine: 'securite-sgs',
    ordre: 201,
    reference: 'AHM 1110 GEN02',
    titre: 'Sécurité de base et SGS',
    dureeHeures: 8,
    validite: '36 mois',
    objectifs: [],
    modules: [],
    aCompleter: [
      'Aucun syllabus fourni : accroche, public visé, prérequis, objectifs, programme, méthode, évaluation, certificat, recyclage et référence réglementaire.',
      'Langue(s), format, prix.',
    ],
  },
  {
    slug: 'ahm-gen03-facteurs-humains',
    partie: 'reglementaire',
    domaine: 'securite-sgs',
    ordre: 202,
    reference: 'AHM 1110 GEN03',
    titre: 'Facteurs humains',
    dureeHeures: 8,
    validite: '36 mois',
    objectifs: [],
    modules: [],
    aCompleter: [
      'Aucun syllabus fourni : accroche, public visé, prérequis, objectifs, programme, méthode, évaluation, certificat, recyclage et référence réglementaire.',
      'Langue(s), format, prix.',
    ],
  },
  {
    slug: 'ahm-gen04-securite-aires-de-trafic',
    partie: 'reglementaire',
    domaine: 'securite-sgs',
    ordre: 203,
    reference: 'AHM 1110 GEN04',
    titre: 'Sécurité sur les aires de trafic',
    resume: 'Le passage obligé avant de travailler près d’un avion.',
    dureeHeures: 8,
    validite: '36 mois',
    public: 'Toute personne travaillant côté piste.',
    prerequis: 'Aucun.',
    objectifs: [
      'reconnaître les dangers de l’aire de trafic ;',
      'respecter les zones de sécurité autour de l’avion ;',
      'prévenir les corps étrangers (FOD) et les dommages avion ;',
      'réagir à un incident et le signaler.',
    ],
    modules: [
      { titre: 'Aire de trafic', contenu: 'Zones, marquages, circulation.' },
      { titre: 'Dangers', contenu: 'Souffle, aspiration, hélices, avitaillement, météo.' },
      { titre: 'Équipements de protection et comportements sûrs' },
      { titre: 'Prévention des FOD et des dommages aux avions' },
      { titre: 'Urgences, signalement et lien avec le SGS' },
    ],
    aCompleter: [
      'Durée : 8 heures dans le catalogue à afficher, « À renseigner » dans le catalogue de syllabus. À confirmer.',
      'Méthode, évaluation, certificat, recyclage et référence réglementaire : non précisés pour cette formation.',
      'Langue(s), format, prix.',
    ],
  },
  {
    slug: 'ahm-gen05-sgs-encadrement',
    partie: 'reglementaire',
    domaine: 'securite-sgs',
    ordre: 204,
    reference: 'AHM 1110 GEN05',
    titre: 'SGS pour l’encadrement',
    dureeHeures: 14,
    validite: '36 mois',
    objectifs: [],
    modules: [],
    aCompleter: [
      'Aucun syllabus fourni : accroche, public visé, prérequis, objectifs, programme, méthode, évaluation, certificat, recyclage et référence réglementaire.',
      'Langue(s), format, prix.',
    ],
  },

  // ===================== Formations métiers =====================
  metier(1, 'piste', {
    slug: 'agent-de-piste-bagagiste',
    reference: 'AHM 1110 RMP04, 09, 16',
    titre: 'Agent de piste bagagiste',
    resume: 'Charger et décharger un avion en toute sécurité dans le respect des procédures.',
    validite: '36 mois',
    public: 'Agents de piste et bagagistes.',
    prerequis: 'Sécurité sur les aires de trafic (GEN04).',
    objectifs: [
      'trier les bagages et préparer les chariots ;',
      'charger et décharger les soutes selon les consignes ;',
      'arrimer et caler la charge ;',
      'communiquer par gestes de base.',
    ],
    modules: [
      { titre: 'Galerie bagages', contenu: 'Tri, étiquettes, priorités.' },
      { titre: 'Types d’avions, soutes et limites de charge' },
      { titre: 'Chargement vrac et unités de chargement (ULD)' },
      { titre: 'Arrimage et charges spéciales' },
      { titre: 'Manutention manuelle et gestes de base' },
      { titre: 'Pratique sur avion' },
    ],
    aCompleter: ['Durée : « À renseigner ».'],
  }),
  metier(2, 'piste', {
    slug: 'guidage-avion-gestes-conventionnels',
    reference: 'AHM 1110 RMP04, 05',
    titre: 'Guidage avion aux gestes conventionnels',
    resume: 'Guider un avion à l’arrivée et au départ avec les signaux normalisés.',
    dureeHeures: 35,
    dureeJours: 5,
    validite: '36 mois',
    public: 'Agents de compagnie ou d’assistance chargés du guidage.',
    prerequis: 'Badge zone avion valable.',
    objectifs: [
      'appliquer les règles de sécurité autour d’un avion en mouvement ;',
      'préparer le poste de stationnement ;',
      'guider l’avion et communiquer avec le cockpit.',
    ],
    modules: [
      { titre: 'Rôle et responsabilités du guideur' },
      { titre: 'Sécurité autour de l’avion' },
      { titre: 'Préparation du poste, calage, balisage' },
      { titre: 'Signaux conventionnels' },
      { titre: 'Pratique en situation réelle' },
    ],
    methodes:
      'Théorie en salle, puis pratique encadrée : 4 h de théorie et 31 h de pratique sur 5 jours.',
    aCompleter: [],
  }),
  metier(3, 'piste', {
    slug: 'depart-aux-casques-fr-an',
    reference: 'AHM 1110 RMP04, 05',
    titre: 'Départ aux casques FR / AN',
    objectifs: [],
    modules: [],
    aCompleter: [
      'Aucun syllabus fourni : accroche, public visé, prérequis, objectifs, programme.',
      'Durée et validité : vides dans le catalogue.',
      'Codes RMP04, 05 (gestes de base, guidage) : vérifier, la communication au casque correspondant au module RMP15.',
    ],
  }),
  metier(4, 'piste', {
    slug: 'conduite-engins-de-piste',
    reference: 'AHM 1110 RMP03, 07, 14',
    titre: 'Conduite des engins de piste',
    resume:
      'Conduire et positionner les engins en toute sécurité sans jamais toucher l’avion par accident.',
    validite: '36 mois',
    public: 'Conducteurs d’engins.',
    prerequis: 'Permis de conduire, sécurité sur les aires de trafic.',
    objectifs: [
      'circuler côté piste selon les règles locales ;',
      'vérifier l’engin avant utilisation ;',
      'approcher, positionner et retirer l’engin ;',
      'manœuvrer les portes de soute.',
    ],
    modules: [
      { titre: 'Règles de circulation côté piste' },
      { titre: 'Vérifications avant utilisation' },
      { titre: 'Engins', contenu: 'Tracteur, tapis, élévateur, groupe de parc.' },
      { titre: 'Approche, test des freins, positionnement, retrait' },
      { titre: 'Portes de soute' },
      { titre: 'Pratique par engin' },
    ],
    aCompleter: [
      'Durée : « À renseigner ».',
      'Intitulé : « Conduite des engins de piste » dans le tableau, « Conduite et mise en place des engins de piste » dans le syllabus. Lequel afficher ?',
    ],
  }),
  metier(5, 'piste', {
    slug: 'refoulement-et-tractage',
    reference: 'AHM 1110 RMP12, 13, 15',
    titre: 'Refoulement et tractage',
    resume: 'Déplacer l’avion en liaison permanente avec le cockpit.',
    validite: '36 mois',
    public: 'Conducteurs de tracteur avion, agents au casque.',
    prerequis: 'Conduite des engins de piste.',
    objectifs: [
      'préparer le refoulement et vérifier la zone ;',
      'atteler et conduire en respectant les limites de braquage ;',
      'échanger avec le cockpit en phraséologie normalisée ;',
      'réagir à une situation anormale.',
    ],
    modules: [
      { titre: 'Rôles de l’équipe de départ' },
      { titre: 'Barre et tracteur', contenu: 'Attelage, limites.' },
      { titre: 'Liaison casque et phraséologie' },
      { titre: 'Refoulement, mise en route, tractage' },
      { titre: 'Situations anormales' },
      { titre: 'Pratique sur avion' },
    ],
    aCompleter: [
      'Durée : « À renseigner ».',
      'Le tableau liste « Refoulement » et « Tractage » séparément, le syllabus les réunit en une seule fiche : une seule page créée. Faut-il deux formations ?',
    ],
  }),
  metier(6, 'piste', {
    slug: 'supervision-chargement-coordination-escale',
    reference: 'AHM 1110 RMP17, 18, 21',
    titre: 'Supervision du chargement et coordination d’escale',
    resume: 'Prendre la responsabilité d’une escale, de l’arrivée au départ.',
    validite: '36 mois',
    public: 'Chefs d’équipe, coordonnateurs.',
    prerequis: 'Expérience d’agent de piste.',
    objectifs: [
      'organiser et surveiller les opérations d’escale ;',
      'contrôler le chargement par rapport aux consignes ;',
      'transmettre les écarts au trafic ;',
      'tenir l’horaire sans sacrifier la sécurité.',
    ],
    modules: [
      { titre: 'Rôle et responsabilités du superviseur' },
      { titre: 'Déroulement de la touchée et points de contrôle' },
      { titre: 'Plan et compte rendu de chargement' },
      { titre: 'Échanges avec le trafic et l’équipage' },
      { titre: 'Gestion des retards et des incidents' },
      { titre: 'Étude de cas et pratique' },
    ],
    aCompleter: ['Durée : « À renseigner ».'],
  }),
  metier(7, 'passage', {
    slug: 'agent-de-passage-comportement-commercial',
    reference: 'AHM 1110 PAX01, 02, 03, 05, 07, 09',
    titre: 'Agent de passage et comportement commercial',
    resume: 'Accueillez, enregistrez et embarquez le passager selon les standards internationaux.',
    validite: '36 mois',
    public: 'Agents de passage, litiges et assistance aux passagers à mobilité réduite.',
    prerequis: 'Aucun.',
    objectifs: [
      'enregistrer le passager et ses bagages ;',
      'prendre en charge les passagers à particularités ;',
      'conduire l’embarquement et le débarquement ;',
      'traiter un litige bagages ;',
      'gérer un client difficile.',
    ],
    modules: [
      { titre: 'Accueil et enregistrement' },
      { titre: 'Passagers à particularités' },
      { titre: 'Embarquement et débarquement' },
      { titre: 'Litiges bagages' },
      { titre: 'Comportement commercial' },
    ],
    aCompleter: [
      'Durée contradictoire : 10 jours dans le tableau, 21 heures sur 3 jours dans le syllabus. Laissée vide en attendant.',
      'La page actuelle du site cite encore l’AHM 42 : édition à mettre à jour.',
    ],
  }),
  metier(8, 'trafic', {
    slug: 'agent-de-trafic',
    reference: 'AHM Lod 1, Lod 2 et Lod 3',
    titre: 'Agent de trafic',
    resume: 'Calculez la masse et le centrage qui autorisent l’avion à décoller.',
    dureeJours: 15,
    validite: '36 mois',
    public: 'Agents de trafic et d’opérations.',
    prerequis: 'Aisance en calcul.',
    objectifs: [
      'expliquer les masses limites et le centrage ;',
      'établir des consignes de chargement ;',
      'produire un devis de masse et centrage ;',
      'traiter un changement de dernière minute (LMC).',
    ],
    modules: [
      { titre: 'Principes de masse et centrage' },
      { titre: 'Limites structurales et charges spéciales' },
      { titre: 'Planification du chargement' },
      { titre: 'Devis manuel et informatisé' },
      { titre: 'Messages opérationnels et LMC' },
      { titre: 'Exercices complets' },
    ],
    referenceReglementaire: 'IATA Airport Handling Manual (AHM), chapitre 5.',
    aCompleter: ['Référence « AHM Lod 1, Lod 2 et Lod 3 » : préciser la forme exacte à afficher.'],
  }),
  metier(9, 'fret-metiers', {
    slug: 'agent-de-fret',
    titre: 'Agent de fret',
    resume: 'Acceptez, stockez et préparez le fret jusqu’à l’avion.',
    dureeJours: 10,
    validite: '36 mois',
    public: 'Agents de fret, magasiniers.',
    prerequis: 'Aucun.',
    objectifs: [
      'contrôler la lettre de transport et les colis ;',
      'stocker selon la nature du fret ;',
      'constituer palettes et conteneurs ;',
      'traiter l’arrivée et les irrégularités.',
    ],
    modules: [
      { titre: 'Chaîne du fret et documents' },
      { titre: 'Acceptation, pesée, étiquetage' },
      {
        titre: 'Stockage et fret spécial',
        contenu: 'Périssables, animaux vivants, valeurs.',
      },
      { titre: 'Constitution des ULD' },
      { titre: 'Arrivée, livraison, irrégularités' },
      { titre: 'Pratique en magasin' },
    ],
    referenceReglementaire: 'IATA Airport Handling Manual (AHM), chapitre 3.',
    aCompleter: ['Code / référence : « À renseigner ».'],
  }),
]
