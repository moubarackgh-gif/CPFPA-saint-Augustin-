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
} from '../types/domain';

export interface FormationRepository {
  getAll(filters?: FormationFilterParams): Promise<Formation[]>;
  getFeatured(): Promise<Formation[]>;
  getBySlug(slug: string): Promise<Formation | null>;
  getByIds(ids: string[]): Promise<Formation[]>;
  getByCentreId(centreId: string): Promise<Formation[]>;
}

export interface CentreRepository {
  getAll(): Promise<TrainingCentre[]>;
  getBySlug(slug: string): Promise<TrainingCentre | null>;
  getByIds(ids: string[]): Promise<TrainingCentre[]>;
}

export interface ContentRepository {
  getInstitutionInfo(): Promise<InstitutionInfo>;
  getAdvantages(): Promise<AdvantageItem[]>;
  getAnnouncements(): Promise<Announcement[]>;
  getTestimonials(): Promise<Testimonial[]>;
  getFaqItems(): Promise<FaqItem[]>;
  submitContactMessage(payload: ContactSubmission): Promise<ContactSubmissionResult>;
}
