import type {
  AdvantageItem,
  Announcement,
  ContactSubmission,
  ContactSubmissionResult,
  FaqItem,
  Formation,
  FormationFilterParams,
  InstitutionInfo,
  Testimonial,
  TrainingCentre,
} from '../../types/domain';
import type { CentreRepository, ContentRepository, FormationRepository } from '../interfaces';

/**
 * Points d'extension prêts pour l'étape 2 (connexion Supabase).
 * Remplacer chaque méthode par des requêtes typées @supabase/supabase-js
 * sans modifier les composants d'interface.
 */
function notConfiguredError(resource: string): Error {
  return new Error(
    `Source Supabase non activée pour "${resource}". Conservez VITE_DATA_SOURCE=demo pour cette étape.`,
  );
}

export class SupabaseFormationRepository implements FormationRepository {
  async getAll(_filters?: FormationFilterParams): Promise<Formation[]> {
    throw notConfiguredError('formations');
  }
  async getFeatured(): Promise<Formation[]> {
    throw notConfiguredError('formations');
  }
  async getBySlug(_slug: string): Promise<Formation | null> {
    throw notConfiguredError('formations');
  }
  async getByIds(_ids: string[]): Promise<Formation[]> {
    throw notConfiguredError('formations');
  }
  async getByCentreId(_centreId: string): Promise<Formation[]> {
    throw notConfiguredError('formations');
  }
}

export class SupabaseCentreRepository implements CentreRepository {
  async getAll(): Promise<TrainingCentre[]> {
    throw notConfiguredError('centres');
  }
  async getBySlug(_slug: string): Promise<TrainingCentre | null> {
    throw notConfiguredError('centres');
  }
  async getByIds(_ids: string[]): Promise<TrainingCentre[]> {
    throw notConfiguredError('centres');
  }
}

export class SupabaseContentRepository implements ContentRepository {
  async getInstitutionInfo(): Promise<InstitutionInfo> {
    throw notConfiguredError('institution');
  }
  async getAdvantages(): Promise<AdvantageItem[]> {
    throw notConfiguredError('advantages');
  }
  async getAnnouncements(): Promise<Announcement[]> {
    throw notConfiguredError('announcements');
  }
  async getTestimonials(): Promise<Testimonial[]> {
    throw notConfiguredError('testimonials');
  }
  async getFaqItems(): Promise<FaqItem[]> {
    throw notConfiguredError('faq');
  }
  async submitContactMessage(_payload: ContactSubmission): Promise<ContactSubmissionResult> {
    throw notConfiguredError('contact_messages');
  }
}
