import type { AnnouncementKind, AvailabilityStatus } from './domain';

export type AdminRole = 'directeur_general' | 'editeur_autorise';

export interface AdminUser {
  id: string;
  fullName: string;
  email: string;
  role: AdminRole;
  roleLabel: string;
  mode: 'demo' | 'supabase';
  lastLoginAt: string;
}

/**
 * Champs strictement autorisés à la modification par le directeur général.
 * La structure, le code, l'image système et les styles ne sont pas modifiables.
 */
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

export interface ManagedFormationState {
  formationId: string;
  published: EditableFormationFields;
  draft: EditableFormationFields | null;
  updatedAt: string;
  updatedBy: string;
}

export interface CarouselItemConfig {
  formationId: string;
  enabled: boolean;
  order: number;
}

export interface CarouselConfig {
  items: CarouselItemConfig[];
  intervalSeconds: number; // Durée d’affichage configurable de 1 à 5 secondes
  updatedAt: string;
}

export interface ManagedAnnouncement {
  id: string;
  kind: AnnouncementKind;
  title: string;
  summary: string;
  publishDate: string; // YYYY-MM-DD
  endDate?: string; // YYYY-MM-DD optionnelle
  status: 'brouillon' | 'publie';
  relatedPath?: string;
  relatedLabel?: string;
  updatedAt: string;
}

export interface SiteSettings {
  phone: string;
  whatsapp: string;
  email: string;
  address: string;
  hours: string;
  generalRegistrationUrl: string;
  externalPlatformApiConnected: boolean; // False tant qu'aucune API autorisée n'est branchée
  updatedAt: string;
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

export interface AuditLogEntry {
  id: string;
  authorName: string;
  authorEmail: string;
  timestamp: string;
  target: string;
  actionType: AuditActionType;
  summary: string;
  isDemo: boolean;
}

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
  timestamp: string; // ISO
  path: string;
  formationSlug?: string;
  formationTitle?: string;
  device: DeviceKind;
  region: string; // Provenance géographique approximative
  isDemoSeed: boolean;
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
  isDemoData: boolean;
}

export interface DemoPersistedStore {
  version: number;
  formations: Record<string, ManagedFormationState>;
  carousel: CarouselConfig;
  announcements: ManagedAnnouncement[];
  settings: SiteSettings;
  auditLogs: AuditLogEntry[];
  analyticsEvents: StoredAnalyticsEvent[];
}
