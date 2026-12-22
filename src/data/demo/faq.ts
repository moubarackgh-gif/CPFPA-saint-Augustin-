import type { FaqItem } from '../../types/domain';

export const DEMO_FAQ: FaqItem[] = [
  {
    id: 'faq-1',
    category: 'Inscription',
    question: "Comment s'inscrire à une formation de l'Institut Horizon Formation ?",
    answer:
      "En cliquant sur « S'inscrire », vous êtes orienté vers la plateforme d'inscription existante de l'établissement. Dans cette version vitrine de démonstration, le bouton ouvre une page dédiée expliquant le fonctionnement prévu en production.",
  },
  {
    id: 'faq-2',
    category: 'Auto-école',
    question: 'Peut-on suivre les cours de code et de conduite à des horaires adaptés ?',
    answer:
      "Oui. Des créneaux sont organisés le matin, l'après-midi et le samedi dans nos trois centres afin de permettre aux étudiants comme aux salariés de progresser régulièrement sur la théorie et la pratique.",
  },
  {
    id: 'faq-3',
    category: 'Auto-école',
    question: 'Quelle différence entre la Conduite automobile et la Conduite de triporteur ?',
    answer:
      "La Conduite automobile s'étend sur 3 mois et prépare à la maîtrise complète d'un véhicule léger (code, piste et circulation). La Conduite de triporteur est un module intensif d'un mois centré sur l'équilibre, le chargement sécurisé et la maniabilité d'un utilitaire à trois roues.",
  },
  {
    id: 'faq-4',
    category: 'Centres',
    question: 'Les mêmes formations sont-elles proposées dans les trois centres ?',
    answer:
      'La Conduite automobile est dispensée à Cotonou, Porto-Novo et Abomey-Calavi. Les autres parcours (triporteur, délégué médical, soutien scolaire, préformation, gestion) sont répartis selon les équipements propres à chaque centre. Chaque fiche précise les centres disponibles.',
  },
  {
    id: 'faq-5',
    category: 'Formations',
    question: 'Les tarifs et dates affichés sur ce site sont-ils définitifs ?',
    answer:
      'Non. Toutes les données présentées dans cette première version (tarifs en FCFA, dates de rentrée, coordonnées et témoignages) sont des données fictives de démonstration qui seront remplacées par les informations officielles via la future base Supabase.',
  },
  {
    id: 'faq-6',
    category: 'Inscription',
    question: 'Est-il possible de demander un renseignement avant de choisir un centre ?',
    answer:
      'Oui. La page Contact permet d’adresser une demande en sélectionnant le centre souhaité. Dans cette démonstration, l’envoi est simulé localement avec génération d’un numéro de référence fictif.',
  },
];
