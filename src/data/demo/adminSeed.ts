import type {
  AdminUser,
  AuditLogEntry,
  CarouselConfig,
  DemoPersistedStore,
  DeviceKind,
  ManagedAnnouncement,
  ManagedFormationState,
  SiteSettings,
  StoredAnalyticsEvent,
} from '../../types/admin';
import { DEMO_ANNOUNCEMENTS } from './announcements';
import { DEMO_FORMATIONS } from './formations';
import { DEMO_INSTITUTION } from './institution';

export const DEMO_ADMIN_USER: AdminUser = {
  id: 'admin-demo-dg',
  fullName: 'Direction Générale (Démo)',
  email: 'direction@horizon-formation.example',
  role: 'directeur_general',
  roleLabel: 'Directeur général (mode démonstration)',
  mode: 'demo',
  lastLoginAt: new Date().toISOString(),
};

const SEEDED_PAGES = [
  { path: '/', weight: 0.34 },
  { path: '/formations', weight: 0.24 },
  { path: '/formations/conduite-automobile', slug: 'conduite-automobile', title: 'Conduite automobile', weight: 0.16 },
  { path: '/formations/delegue-medical', slug: 'delegue-medical', title: 'Délégué médical', weight: 0.09 },
  { path: '/formations/conduite-de-triporteur', slug: 'conduite-de-triporteur', title: 'Conduite de triporteur', weight: 0.06 },
  { path: '/centres', weight: 0.05 },
  { path: '/formations/soutien-scolaire', slug: 'soutien-scolaire', title: 'Soutien scolaire', weight: 0.03 },
  { path: '/formations/initiation-a-la-gestion', slug: 'initiation-a-la-gestion', title: 'Initiation à la gestion', weight: 0.02 },
  { path: '/contact', weight: 0.01 },
];

const SEEDED_REGIONS = [
  'Cotonou et environs (approx.)',
  'Abomey-Calavi (approx.)',
  'Porto-Novo (approx.)',
  'Parakou / Nord (approx.)',
  'Bohicon / Centre (approx.)',
  'Autres localités (approx.)',
];

function deterministicRand(seed: number): number {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
}

function generateDemoAnalyticsEvents(): StoredAnalyticsEvent[] {
  const events: StoredAnalyticsEvent[] = [];
  const now = new Date();
  let counter = 1;

  // Génère un historique réaliste et cohérent sur 365 jours (plus dense sur les 30 derniers jours)
  for (let daysAgo = 0; daysAgo < 365; daysAgo++) {
    const dayDate = new Date(now.getTime() - daysAgo * 86_400_000);
    const isRecent = daysAgo < 30;
    const isLastWeek = daysAgo < 7;
    const baseCount = daysAgo === 0 ? 18 : isLastWeek ? 14 : isRecent ? 11 : daysAgo % 3 === 0 ? 7 : 4;
    const variability = Math.floor(deterministicRand(daysAgo + 11) * 5);
    const dayVisits = baseCount + variability;

    for (let i = 0; i < dayVisits; i++) {
      const rPage = deterministicRand(counter * 1.7 + daysAgo);
      let cumulative = 0;
      let chosen = SEEDED_PAGES[0];
      for (const page of SEEDED_PAGES) {
        cumulative += page.weight;
        if (rPage <= cumulative) {
          chosen = page;
          break;
        }
      }

      const rDevice = deterministicRand(counter * 2.3 + i);
      const device: DeviceKind = rDevice < 0.62 ? 'Mobile' : rDevice < 0.92 ? 'Ordinateur' : 'Tablette';

      const rRegion = deterministicRand(counter * 3.1 + daysAgo);
      const regionIndex =
        rRegion < 0.42 ? 0 : rRegion < 0.68 ? 1 : rRegion < 0.82 ? 2 : rRegion < 0.9 ? 3 : rRegion < 0.96 ? 4 : 5;

      const hour = 8 + Math.floor(deterministicRand(counter * 4.7) * 11);
      const minute = Math.floor(deterministicRand(counter * 5.3) * 60);
      const ts = new Date(dayDate);
      ts.setHours(hour, minute, 0, 0);

      if (ts.getTime() > now.getTime()) {
        ts.setTime(now.getTime() - (i + 1) * 600_000);
      }

      events.push({
        id: `demo-ev-${counter}`,
        kind: chosen.slug ? 'formation_view' : 'page_view',
        timestamp: ts.toISOString(),
        path: chosen.path,
        formationSlug: chosen.slug,
        formationTitle: chosen.title,
        device,
        region: SEEDED_REGIONS[regionIndex],
        isDemoSeed: true,
      });

      // Clics d'inscription fictifs (~14% des visites de formation / catalogue)
      if (deterministicRand(counter * 7.9) < (chosen.slug ? 0.22 : 0.08)) {
        const regTs = new Date(Math.min(ts.getTime() + 90_000, now.getTime()));
        events.push({
          id: `demo-reg-${counter}`,
          kind: 'registration_click',
          timestamp: regTs.toISOString(),
          path: chosen.path,
          formationSlug: chosen.slug ?? 'conduite-automobile',
          formationTitle: chosen.title ?? 'Conduite automobile',
          device,
          region: SEEDED_REGIONS[regionIndex],
          isDemoSeed: true,
        });
      }

      // Clics WhatsApp (~5%)
      if (deterministicRand(counter * 9.3) < 0.05) {
        const waTs = new Date(Math.min(ts.getTime() + 120_000, now.getTime()));
        events.push({
          id: `demo-wa-${counter}`,
          kind: 'whatsapp_click',
          timestamp: waTs.toISOString(),
          path: chosen.path,
          device,
          region: SEEDED_REGIONS[regionIndex],
          isDemoSeed: true,
        });
      }

      // Clics e-mail (~2.5%)
      if (deterministicRand(counter * 11.1) < 0.025) {
        const mailTs = new Date(Math.min(ts.getTime() + 150_000, now.getTime()));
        events.push({
          id: `demo-mail-${counter}`,
          kind: 'email_click',
          timestamp: mailTs.toISOString(),
          path: chosen.path,
          device,
          region: SEEDED_REGIONS[regionIndex],
          isDemoSeed: true,
        });
      }

      counter++;
    }
  }

  return events;
}

export function createInitialDemoStore(): DemoPersistedStore {
  const nowIso = new Date().toISOString();

  const formations: Record<string, ManagedFormationState> = {};
  for (const item of DEMO_FORMATIONS) {
    formations[item.id] = {
      formationId: item.id,
      published: {
        shortDescription: item.shortDescription,
        duration: item.duration,
        tuitionLabel: item.tuitionLabel,
        nextSessionDate: item.nextSessionDate,
        registrationDeadline: item.registrationDeadline,
        availability: item.availability,
        registrationUrl: `https://inscription-demo.horizon-formation.example/inscription?formation=${encodeURIComponent(item.externalRegistrationSlug)}`,
      },
      draft: null,
      updatedAt: '2026-12-10T09:30:00.000Z',
      updatedBy: 'Direction Générale (Démo)',
    };
  }

  const featuredItems = DEMO_FORMATIONS.filter((item) => item.featured)
    .sort((a, b) => (a.featuredOrder ?? 99) - (b.featuredOrder ?? 99))
    .map((item, index) => ({
      formationId: item.id,
      enabled: true,
      order: index + 1,
    }));

  const nonFeaturedItems = DEMO_FORMATIONS.filter((item) => !item.featured).map((item, index) => ({
    formationId: item.id,
    enabled: false,
    order: featuredItems.length + index + 1,
  }));

  const carousel: CarouselConfig = {
    items: [...featuredItems, ...nonFeaturedItems],
    intervalSeconds: 15,
    updatedAt: '2026-12-12T14:15:00.000Z',
  };

  const announcements: ManagedAnnouncement[] = [
    ...DEMO_ANNOUNCEMENTS.map((ann) => ({
      id: ann.id,
      kind: ann.kind,
      title: ann.title,
      summary: ann.summary,
      publishDate: ann.isoDate,
      endDate: undefined,
      status: 'publie' as const,
      relatedPath: ann.relatedPath,
      relatedLabel: ann.relatedLabel,
      updatedAt: ann.isoDate,
    })),
    {
      id: 'ann-brouillon-1',
      kind: 'Événement',
      title: 'Atelier sécurité routière — Campus Abomey-Calavi (brouillon)',
      summary:
        "Session de sensibilisation prévue avec des intervenants locaux. Annonce enregistrée en brouillon et non visible du public tant qu'elle n'est pas publiée.",
      publishDate: '2027-02-14',
      endDate: '2027-02-20',
      status: 'brouillon',
      relatedPath: '/centres/centre-horizon-abomey-calavi',
      relatedLabel: 'Voir le centre',
      updatedAt: nowIso,
    },
  ];

  const settings: SiteSettings = {
    phone: DEMO_INSTITUTION.contact.phone,
    whatsapp: DEMO_INSTITUTION.contact.whatsapp,
    email: DEMO_INSTITUTION.contact.email,
    address: DEMO_INSTITUTION.contact.address,
    hours: DEMO_INSTITUTION.contact.hours,
    generalRegistrationUrl: 'https://inscription-demo.horizon-formation.example/inscription',
    externalPlatformApiConnected: false,
    updatedAt: '2026-12-08T10:00:00.000Z',
  };

  const auditLogs: AuditLogEntry[] = [
    {
      id: 'audit-seed-1',
      authorName: 'Direction Générale (Démo)',
      authorEmail: 'direction@horizon-formation.example',
      timestamp: '2026-12-15T09:10:00.000Z',
      target: 'Annonce : Ouverture des inscriptions — Session de janvier 2027',
      actionType: 'annonce',
      summary: 'Publication initiale de l’annonce de rentrée (donnée fictive).',
      isDemo: true,
    },
    {
      id: 'audit-seed-2',
      authorName: 'Direction Générale (Démo)',
      authorEmail: 'direction@horizon-formation.example',
      timestamp: '2026-12-12T14:15:00.000Z',
      target: 'Carrousel « Formations à la une »',
      actionType: 'carrousel',
      summary: 'Configuration de l’ordre d’affichage et cadence fixée à 15 secondes.',
      isDemo: true,
    },
    {
      id: 'audit-seed-3',
      authorName: 'Direction Générale (Démo)',
      authorEmail: 'direction@horizon-formation.example',
      timestamp: '2026-12-10T09:30:00.000Z',
      target: 'Formation : Conduite automobile',
      actionType: 'publication',
      summary: 'Vérification du tarif indicatif et de la date limite (données de démonstration).',
      isDemo: true,
    },
    {
      id: 'audit-seed-4',
      authorName: 'Direction Générale (Démo)',
      authorEmail: 'direction@horizon-formation.example',
      timestamp: '2026-12-08T10:00:00.000Z',
      target: 'Coordonnées officielles',
      actionType: 'coordonnees',
      summary: 'Initialisation des coordonnées de démonstration des trois centres.',
      isDemo: true,
    },
  ];

  return {
    version: 1,
    formations,
    carousel,
    announcements,
    settings,
    auditLogs,
    analyticsEvents: generateDemoAnalyticsEvents(),
  };
}
