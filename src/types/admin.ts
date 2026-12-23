import type { AvailabilityStatus } from './domain';

export type AdminRole = 'directeur_general' | 'editeur_autorise';

export interface AdminUser {
  id: string;
  fullName: string;
  email: string;
  role: AdminRole;
  roleLabel: string;
  lastLoginAt: string;
}

/** Champs de contenu modifiables depuis l’administration, sans accès au code ni à l’infrastructure. */
export interface EditableFormationFields {
  title?: string;
  shortDescription: string;
  duration: string;
  durationMonths?: number;
  tuitionLabel: string;
  nextSessionDate: string;
  registrationDeadline: string;
  availability: AvailabilityStatus;
  registrationUrl: string;
  fullDescription?: string;
  requiredLevel?: string;
  requiredEquipment?: string;
  registrationFeeXof?: number;
  uniformFeeXof?: number;
  admissionRequirementsText?: string;
  objectivesText?: string;
  scheduleSummary?: string;
  certificationLabel?: string;
  imageUrl?: string;
  imageAlt?: string;
  additionalFeesText?: string;
}

export type AuditActionType =
  | 'connexion'
  | 'brouillon'
  | 'publication'
  | 'annulation'
  | 'carrousel'
  | 'coordonnees'
  | 'annonce'
  | 'lien_inscription'
  | 'reinitialisation'
  | 'export_pdf';

export type TrackedEventKind =
  | 'page_view'
  | 'formation_view'
  | 'registration_click'
  | 'whatsapp_click'
  | 'email_click';

export type DeviceKind = 'Mobile' | 'Ordinateur' | 'Tablette';

export interface StoredAnalyticsEvent {
  id: string;
  kind: TrackedEventKind;
  timestamp: string;
  path: string;
  formationSlug?: string;
  formationTitle?: string;
  device: DeviceKind;
  region: string;
}

export type AnalyticsPeriod = 'today' | '7d' | '30d' | 'year';

export interface PeriodSummaryMetrics {
  visitors: number;
  pageViews: number;
  registrationClicks: number;
  whatsappClicks: number;
  emailClicks: number;
  confirmedRegistrationsAvailable: boolean;
  confirmedRegistrationsCount: number | null;
}

export interface TopItemStat {
  label: string;
  sublabel?: string;
  count: number;
}

export interface TrendPoint {
  label: string;
  visiteurs: number;
  clicsInscription: number;
}

export interface BreakdownPoint {
  name: string;
  value: number;
}

export interface AdminDashboardSnapshot {
  period: AnalyticsPeriod;
  periodLabel: string;
  comparisonLabel: string;
  current: PeriodSummaryMetrics;
  previous: PeriodSummaryMetrics;
  todayVisitors: number;
  weekVisitors: number;
  monthVisitors: number;
  yearVisitors: number;
  topPages: TopItemStat[];
  topFormations: TopItemStat[];
  deviceBreakdown: BreakdownPoint[];
  regionBreakdown: BreakdownPoint[];
  trendSeries: TrendPoint[];
}
