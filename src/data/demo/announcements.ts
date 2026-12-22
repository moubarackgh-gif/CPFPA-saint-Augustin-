import type { Announcement } from '../../types/domain';

export const DEMO_ANNOUNCEMENTS: Announcement[] = [
  {
    id: 'ann-inscriptions',
    kind: 'Inscriptions',
    title: 'Ouverture des inscriptions — Session de janvier 2027',
    summary:
      "Les dossiers de préinscription sont ouverts pour les filières auto-école (automobile et triporteur), soutien scolaire et initiation à la gestion dans nos trois centres.",
    dateLabel: '15 décembre 2026',
    isoDate: '2026-12-15',
    relatedPath: '/formations',
    relatedLabel: 'Consulter le catalogue',
  },
  {
    id: 'ann-rentree',
    kind: 'Rentrée',
    title: 'Prochaine rentrée du pôle auto-école',
    summary:
      'La nouvelle cohorte Conduite automobile démarre le 12 janvier 2027 simultanément à Cotonou, Porto-Novo et Abomey-Calavi. Les séances de code sont planifiées dès la première semaine.',
    dateLabel: '12 janvier 2027',
    isoDate: '2027-01-12',
    relatedPath: '/formations/conduite-automobile',
    relatedLabel: 'Voir la fiche auto-école',
  },
  {
    id: 'ann-echeance',
    kind: 'Échéance',
    title: 'Date limite pour la promotion Délégué médical',
    summary:
      'Les entretiens pédagogiques et la validation des dossiers pour la rentrée de février seront clôturés le 26 janvier 2027 (calendrier fictif de démonstration).',
    dateLabel: '26 janvier 2027',
    isoDate: '2027-01-26',
    relatedPath: '/formations/delegue-medical',
    relatedLabel: 'Détails de la formation',
  },
  {
    id: 'ann-evenement',
    kind: 'Événement',
    title: 'Matinée portes ouvertes & sécurité routière',
    summary:
      'Visite guidée du campus de Cotonou, présentation des ateliers pratiques et démonstrations commentées sur la piste de conduite automobile et triporteur.',
    dateLabel: '9 janvier 2027',
    isoDate: '2027-01-09',
    relatedPath: '/centres/centre-horizon-cotonou',
    relatedLabel: 'Informations du centre',
  },
];
