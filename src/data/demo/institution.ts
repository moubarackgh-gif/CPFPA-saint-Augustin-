import type { AdvantageItem, InstitutionInfo } from '../../types/domain';

export const DEMO_INSTITUTION: InstitutionInfo = {
  name: 'CPFPA SAINT AUGUSTIN',
  shortWordmark: 'CPFPA SAINT AUGUSTIN',
  slogan: 'Développez vos compétences, construisez votre avenir.',
  heroSummary:
    "Établissement de formation multi-centres implanté à Cotonou, Porto-Novo et Abomey-Calavi. Des parcours pratiques en auto-école, délégation médicale, préformation, parascolaire et gestion professionnelle.",
  heroImageUrl: '/src/assets/images/hero_campus_horizon_1797911880069.jpg',
  heroImageAlt:
    "Campus de CPFPA Saint-Augustin accueillant des apprenants dans la cour principale ensoleillée.",
  mission:
    "Former des citoyens et professionnels immédiatement opérationnels grâce à un encadrement structuré, des équipements adaptés et un lien direct avec les réalités du terrain.",
  vision:
    "Devenir un pôle de référence en formation pratique et en apprentissage de la conduite sécurisée sur le littoral béninois, accessible depuis trois centres complémentaires.",
  pedagogicalApproach:
    "Nos programmes privilégient la mise en situation réelle : pistes aménagées et véhicules à double commande pour l'auto-école, simulations d'entretiens pour la délégation médicale, groupes restreints pour le soutien scolaire et études de cas concrètes en gestion.",
  trainingDomains: [
    {
      id: 'dom-auto',
      title: 'Auto-école & Mobilité sécurisée',
      description:
        'Code de la route structuré, conduite automobile sur piste et en circulation, et maîtrise professionnelle du triporteur.',
      categoryFilter: 'Auto-école',
    },
    {
      id: 'dom-pro',
      title: 'Formations professionnelles',
      description:
        'Parcours métiers orientés vers la santé (délégué médical) et les fondamentaux de la gestion administrative et commerciale.',
      categoryFilter: 'Formation professionnelle',
    },
    {
      id: 'dom-pre',
      title: 'Préformation & Orientation',
      description:
        'Remise à niveau méthodologique, posture professionnelle et préparation à l’insertion pour sécuriser la suite du parcours.',
      categoryFilter: 'Préformation',
    },
    {
      id: 'dom-para',
      title: 'Soutien parascolaire',
      description:
        'Accompagnement encadré pour consolider les acquis scolaires, préparer les examens et installer de bonnes habitudes de travail.',
      categoryFilter: 'Parascolaire',
    },
  ],
  contact: {
    phone: '+229 01 00 00 01 00',
    whatsapp: '+229 01 00 00 01 01',
    whatsappHref: 'https://wa.me/2290100000101',
    email: 'contact@horizon-formation.example',
    address: 'Boulevard de la Marina (adresse fictive), Haie Vive, Cotonou',
    hours: 'Lundi – Vendredi : 08h00 – 18h30 · Samedi : 08h30 – 13h00',
  },
  legalNotice:
    "Mentions légales de démonstration : les informations institutionnelles de CPFPA Saint-Augustin présentées sur cette maquette restent à confirmer avant publication. Les adresses, numéros de téléphone, e-mails, tarifs et dates affichés sont purement illustratifs et devront être remplacés par les informations officielles avant mise en ligne.",
  privacyPolicy:
    "Politique de confidentialité de démonstration : aucune donnée personnelle n'est transmise à un serveur externe dans cette première version. Le formulaire de contact simule l'envoi localement. Lors de la connexion à la plateforme d'inscription existante et à Supabase, les mentions de traitement et de conservation seront complétées.",
};

export const DEMO_ADVANTAGES: AdvantageItem[] = [
  {
    id: 'adv-pratique',
    index: '01',
    title: 'Formations orientées vers la pratique',
    description:
      'Chaque module associe théorie ciblée et exercices concrets sur piste aménagée, en salle d’étude de cas ou en simulation métier.',
    detailNote: 'Donnée de démonstration à valider avant publication.',
  },
  {
    id: 'adv-accompagnement',
    index: '02',
    title: 'Accompagnement des apprenants',
    description:
      'Un suivi régulier de la progression par les formateurs, des bilans intermédiaires et un appui clair jusqu’aux évaluations finales.',
    detailNote: 'Donnée de démonstration à valider avant publication.',
  },
  {
    id: 'adv-centres',
    index: '03',
    title: 'Plusieurs centres de formation',
    description:
      'Trois implantations complémentaires à Cotonou, Porto-Novo et Abomey-Calavi pour étudier à proximité de votre domicile ou activité.',
    detailNote: 'Donnée de démonstration à valider avant publication.',
  },
  {
    id: 'adv-parcours',
    index: '04',
    title: 'Parcours professionnels adaptés',
    description:
      'Des rythmes souples (semaine, soir ou samedi) et des durées courtes ou intermédiaires pensées pour les étudiants et les actifs.',
    detailNote: 'Donnée de démonstration à valider avant publication.',
  },
];
