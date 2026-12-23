export type FormationCategory =
  | 'Auto-école'
  | 'Formation professionnelle'
  | 'Parascolaire'
  | 'Préformation';

export type AvailabilityStatus = 'Ouverte' | 'Bientôt disponible' | 'Complet';

export interface Formation {
  id: string;
  slug: string;
  title: string;
  category: FormationCategory;
  shortDescription: string;
  fullDescription: string;
  duration: string;
  durationMonths: number;
  tuitionLabel: string;
  tuitionAmountXof: number;
  registrationFeeXof?: number;
  uniformFeeXof?: number;
  requiredLevel?: string;
  requiredEquipment?: string;
  additionalFees?: Array<{ label: string; amountXof: number }>;
  nextSessionDate: string;
  registrationDeadline: string;
  centreIds: string[];
  availability: AvailabilityStatus;
  featured: boolean;
  featuredOrder?: number;
  imageUrl: string;
  imageAlt: string;
  admissionRequirements: string[];
  objectives: string[];
  scheduleSummary: string;
  certificationLabel: string;
  externalRegistrationSlug: string;
  registrationUrl?: string;
  isDrivingSchoolHighlight?: boolean;
}

export interface TrainingCentre {
  id: string;
  slug: string;
  name: string;
  city: string;
  district: string;
  address: string;
  phone: string;
  whatsapp: string;
  email: string;
  openingHours: string;
  shortDescription: string;
  fullDescription: string;
  facilities: string[];
  formationIds: string[];
  mapCoordinates: {
    lat: number;
    lng: number;
  };
  accentTone: 'navy' | 'steel' | 'amber';
  isMainCampus?: boolean;
}

export type AnnouncementKind =
  | 'Inscriptions'
  | 'Rentrée'
  | 'Échéance'
  | 'Événement';

export interface Announcement {
  id: string;
  kind: AnnouncementKind;
  title: string;
  summary: string;
  dateLabel: string;
  isoDate: string;
  relatedPath?: string;
  relatedLabel?: string;
}

export interface Testimonial {
  id: string;
  authorName: string;
  role: string;
  programLabel: string;
  centreLabel: string;
  quote: string;
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
  category: 'Inscription' | 'Formations' | 'Auto-école' | 'Centres';
}

export interface AdvantageItem {
  id: string;
  index: string;
  title: string;
  description: string;
  detailNote: string;
}

export interface InstitutionInfo {
  name: string;
  shortWordmark: string;
  slogan: string;
  heroSummary: string;
  heroImageUrl: string;
  heroImageAlt: string;
  generalRegistrationUrl?: string;
  mission: string;
  vision: string;
  pedagogicalApproach: string;
  trainingDomains: {
    id: string;
    title: string;
    description: string;
    categoryFilter: FormationCategory;
  }[];
  contact: {
    phone: string;
    whatsapp: string;
    whatsappHref: string;
    email: string;
    address: string;
    hours: string;
  };
  legalNotice: string;
  privacyPolicy: string;
}

export interface FormationFilterParams {
  search?: string;
  category?: FormationCategory | 'Toutes';
  centreId?: string | 'tous';
  availability?: AvailabilityStatus | 'Toutes';
}

export interface ContactSubmission {
  fullName: string;
  email: string;
  phone: string;
  centreId: string;
  subject: string;
  message: string;
}

export interface ContactSubmissionResult {
  success: boolean;
  referenceId: string;
  submittedAt: string;
  mode: 'demo' | 'supabase';
}
