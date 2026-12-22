import { formationRepository } from '../repositories';
import type {
  AvailabilityStatus,
  Formation,
  FormationCategory,
  FormationFilterParams,
} from '../types/domain';

export const FORMATION_CATEGORIES: Array<FormationCategory | 'Toutes'> = [
  'Toutes',
  'Auto-école',
  'Formation professionnelle',
  'Préformation',
  'Parascolaire',
];

export const AVAILABILITY_OPTIONS: Array<AvailabilityStatus | 'Toutes'> = [
  'Toutes',
  'Ouverte',
  'Bientôt disponible',
  'Complet',
];

export const formationService = {
  list(filters?: FormationFilterParams): Promise<Formation[]> {
    return formationRepository.getAll(filters);
  },
  listFeatured(): Promise<Formation[]> {
    return formationRepository.getFeatured();
  },
  getBySlug(slug: string): Promise<Formation | null> {
    return formationRepository.getBySlug(slug);
  },
  listByCentre(centreId: string): Promise<Formation[]> {
    return formationRepository.getByCentreId(centreId);
  },
  listByIds(ids: string[]): Promise<Formation[]> {
    return formationRepository.getByIds(ids);
  },
};
