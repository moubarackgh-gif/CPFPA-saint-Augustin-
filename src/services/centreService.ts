import { centreRepository } from '../repositories';
import type { TrainingCentre } from '../types/domain';

export const centreService = {
  list(): Promise<TrainingCentre[]> {
    return centreRepository.getAll();
  },
  getBySlug(slug: string): Promise<TrainingCentre | null> {
    return centreRepository.getBySlug(slug);
  },
  listByIds(ids: string[]): Promise<TrainingCentre[]> {
    return centreRepository.getByIds(ids);
  },
};
