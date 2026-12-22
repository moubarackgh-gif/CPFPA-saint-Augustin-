import type { Testimonial } from '../../types/domain';

export const DEMO_TESTIMONIALS: Testimonial[] = [
  {
    id: 'testi-1',
    authorName: 'Amina K. (profil fictif)',
    role: 'Ancienne apprenante',
    programLabel: 'Conduite automobile',
    centreLabel: 'Centre Horizon Cotonou',
    quote:
      "La progression entre la salle de code, la piste fermée et la circulation en ville m'a permis d'aborder l'examen avec beaucoup de calme et des réflexes solides.",
    isFictionalDemo: true,
  },
  {
    id: 'testi-2',
    authorName: 'Romaric D. (profil fictif)',
    role: 'Apprenant diplômé',
    programLabel: 'Délégué médical',
    centreLabel: 'Centre Horizon Abomey-Calavi',
    quote:
      'Les simulations de visite médicale et les retours précis des formateurs ont rendu la transition vers le terrain beaucoup plus concrète dès la fin du cursus.',
    isFictionalDemo: true,
  },
  {
    id: 'testi-3',
    authorName: 'Nadia S. (profil fictif)',
    role: 'Parent d’élève',
    programLabel: 'Soutien scolaire',
    centreLabel: 'Centre Horizon Porto-Novo',
    quote:
      'Le petit groupe et le point trimestriel nous ont aidés à suivre les progrès de notre fils et à installer une méthode de travail régulière à la maison.',
    isFictionalDemo: true,
  },
];
