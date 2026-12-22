import type { TrainingCentre } from '../../types/domain';

export const DEMO_CENTRES: TrainingCentre[] = [
  {
    id: 'centre-cotonou',
    slug: 'centre-horizon-cotonou',
    name: 'Centre Horizon Cotonou',
    city: 'Cotonou',
    district: 'Haie Vive (secteur fictif)',
    address: 'Rue 402, Parcelle D — Haie Vive, Cotonou (adresse fictive)',
    phone: '+229 01 00 00 01 10',
    whatsapp: '+229 01 00 00 01 11',
    email: 'cotonou@horizon-formation.example',
    openingHours: 'Lun – Ven : 08h00 – 18h30 · Sam : 08h30 – 13h00',
    shortDescription:
      'Siège principal doté d’une piste de manœuvre auto-école, de salles multimédias pour le code et d’un pôle dédié aux formations professionnelles.',
    fullDescription:
      "Le Centre Horizon Cotonou regroupe la direction pédagogique, le pôle principal de délégation médicale et un espace complet dédié à l'auto-école (code en salle climatisée, simulateur pédagogique fictif et flotte de véhicules d'apprentissage). Il accueille également les ateliers de gestion et de préformation.",
    facilities: [
      'Piste fermée de manœuvre automobile et triporteur',
      'Salle de code de la route équipée de supports visuels',
      'Deux salles de séminaire pour la délégation médicale et la gestion',
      'Bibliothèque d’étude pour le soutien scolaire',
    ],
    formationIds: [
      'form-auto-b',
      'form-delegue-medical',
      'form-triporteur',
      'form-gestion',
      'form-preformation',
    ],
    mapCoordinates: { lat: 6.3561, lng: 2.4046 },
    accentTone: 'navy',
    isMainCampus: true,
  },
  {
    id: 'centre-porto-novo',
    slug: 'centre-horizon-porto-novo',
    name: 'Centre Horizon Porto-Novo',
    city: 'Porto-Novo',
    district: 'Ouando (secteur fictif)',
    address: 'Avenue des Jardins, Lot 18 — Ouando, Porto-Novo (adresse fictive)',
    phone: '+229 01 00 00 01 20',
    whatsapp: '+229 01 00 00 01 21',
    email: 'portonovo@horizon-formation.example',
    openingHours: 'Lun – Ven : 08h00 – 18h00 · Sam : 09h00 – 13h00',
    shortDescription:
      'Centre de proximité axé sur l’auto-école, le soutien scolaire encadré et la préparation professionnelle des jeunes diplômés.',
    fullDescription:
      "Installé dans le quartier fictif d'Ouando, le Centre Horizon Porto-Novo privilégie les petits effectifs pour garantir un suivi individuel rigoureux. Il offre un cadre calme aux élèves du parascolaire et un départ direct vers les parcours urbains d'apprentissage de la conduite.",
    facilities: [
      'Terrain d’initiation aux manœuvres de conduite',
      'Salle de révision et d’exercices pour le code',
      'Trois salles lumineuses de soutien scolaire en groupe restreint',
      'Bureau d’orientation et de préformation',
    ],
    formationIds: [
      'form-auto-b',
      'form-soutien-scolaire',
      'form-preformation',
      'form-gestion',
    ],
    mapCoordinates: { lat: 6.4969, lng: 2.6289 },
    accentTone: 'steel',
  },
  {
    id: 'centre-abomey-calavi',
    slug: 'centre-horizon-abomey-calavi',
    name: 'Centre Horizon Abomey-Calavi',
    city: 'Abomey-Calavi',
    district: 'Arconville (secteur fictif)',
    address: 'Carrefour du Campus, Ilot 7 — Arconville, Abomey-Calavi (adresse fictive)',
    phone: '+229 01 00 00 01 30',
    whatsapp: '+229 01 00 00 01 31',
    email: 'calavi@horizon-formation.example',
    openingHours: 'Lun – Ven : 08h00 – 18h30 · Sam : 08h30 – 13h30',
    shortDescription:
      'Campus dynamique proche de la zone universitaire, idéal pour les étudiants en auto-école, triporteur, délégué médical et soutien scolaire.',
    fullDescription:
      "Le Centre Horizon Abomey-Calavi répond aux besoins des étudiants, jeunes actifs et entrepreneurs locaux grâce à des horaires aménagés et une vaste cour asphaltée permettant la pratique simultanée de la conduite automobile et du triporteur en toute sécurité.",
    facilities: [
      'Grande aire goudronnée pour exercices auto et triporteur',
      'Salle modulable pour les ateliers de gestion pratique',
      'Espace calme de tutorat et d’accompagnement parascolaire',
      'Zone d’accueil et d’information sur les inscriptions',
    ],
    formationIds: [
      'form-auto-b',
      'form-triporteur',
      'form-delegue-medical',
      'form-soutien-scolaire',
    ],
    mapCoordinates: { lat: 6.4485, lng: 2.3557 },
    accentTone: 'amber',
  },
];
