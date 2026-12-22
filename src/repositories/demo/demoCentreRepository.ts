import { DEMO_CENTRES } from '../../data/demo/centres';
import type { TrainingCentre } from '../../types/domain';
import type { CentreRepository } from '../interfaces';

export class DemoCentreRepository implements CentreRepository {
  async getAll(): Promise<TrainingCentre[]> {
    return [...DEMO_CENTRES];
  }

  async getBySlug(slug: string): Promise<TrainingCentre | null> {
    return DEMO_CENTRES.find((centre) => centre.slug === slug) ?? null;
  }

  async getByIds(ids: string[]): Promise<TrainingCentre[]> {
    const idSet = new Set(ids);
    return DEMO_CENTRES.filter((centre) => idSet.has(centre.id));
  }
}
