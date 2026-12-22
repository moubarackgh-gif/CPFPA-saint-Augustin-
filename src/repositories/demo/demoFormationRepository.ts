import { DEMO_FORMATIONS } from '../../data/demo/formations';
import type { Formation, FormationFilterParams } from '../../types/domain';
import type { FormationRepository } from '../interfaces';
import { getDemoStore } from './demoStore';

function mergePublishedFormation(base: Formation): Formation {
  const store = getDemoStore();
  const managed = store.formations[base.id];
  if (!managed) return base;

  return {
    ...base,
    shortDescription: managed.published.shortDescription,
    duration: managed.published.duration,
    tuitionLabel: managed.published.tuitionLabel,
    nextSessionDate: managed.published.nextSessionDate,
    registrationDeadline: managed.published.registrationDeadline,
    availability: managed.published.availability,
  };
}

export class DemoFormationRepository implements FormationRepository {
  async getAll(filters?: FormationFilterParams): Promise<Formation[]> {
    let items = DEMO_FORMATIONS.map(mergePublishedFormation);

    if (filters?.search && filters.search.trim().length > 0) {
      const normalized = filters.search.trim().toLowerCase();
      items = items.filter(
        (item) =>
          item.title.toLowerCase().includes(normalized) ||
          item.category.toLowerCase().includes(normalized) ||
          item.shortDescription.toLowerCase().includes(normalized),
      );
    }

    if (filters?.category && filters.category !== 'Toutes') {
      items = items.filter((item) => item.category === filters.category);
    }

    if (filters?.centreId && filters.centreId !== 'tous') {
      items = items.filter((item) => item.centreIds.includes(filters.centreId!));
    }

    if (filters?.availability && filters.availability !== 'Toutes') {
      items = items.filter((item) => item.availability === filters.availability);
    }

    return items;
  }

  async getFeatured(): Promise<Formation[]> {
    const store = getDemoStore();
    const activeEntries = [...store.carousel.items]
      .filter((entry) => entry.enabled)
      .sort((a, b) => a.order - b.order);

    const results: Formation[] = [];
    for (const entry of activeEntries) {
      const base = DEMO_FORMATIONS.find((item) => item.id === entry.formationId);
      if (base) {
        results.push({
          ...mergePublishedFormation(base),
          featured: true,
          featuredOrder: entry.order,
        });
      }
    }
    return results;
  }

  async getBySlug(slug: string): Promise<Formation | null> {
    const base = DEMO_FORMATIONS.find((item) => item.slug === slug);
    return base ? mergePublishedFormation(base) : null;
  }

  async getByIds(ids: string[]): Promise<Formation[]> {
    const idSet = new Set(ids);
    return DEMO_FORMATIONS.filter((item) => idSet.has(item.id)).map(mergePublishedFormation);
  }

  async getByCentreId(centreId: string): Promise<Formation[]> {
    return DEMO_FORMATIONS.filter((item) => item.centreIds.includes(centreId)).map(
      mergePublishedFormation,
    );
  }
}
