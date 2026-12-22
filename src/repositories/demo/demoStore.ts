import { createInitialDemoStore, DEMO_ADMIN_USER } from '../../data/demo/adminSeed';
import type {
  AdminUser,
  AuditActionType,
  AuditLogEntry,
  CarouselItemConfig,
  DemoPersistedStore,
  DeviceKind,
  EditableFormationFields,
  ManagedAnnouncement,
  SiteSettings,
  TrackedEventKind,
} from '../../types/admin';
import { clampCarouselInterval } from '../../utils/validation';

const STORAGE_KEY = 'ihf_demo_store_v1';

type Listener = () => void;

const listeners = new Set<Listener>();
let memoryStore: DemoPersistedStore | null = null;

function notifyListeners() {
  listeners.forEach((listener) => listener());
}

function readFromStorage(): DemoPersistedStore {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const initial = createInitialDemoStore();
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(initial));
      return initial;
    }
    const parsed = JSON.parse(raw) as DemoPersistedStore;
    if (!parsed || parsed.version !== 1 || !parsed.formations || !parsed.analyticsEvents) {
      const initial = createInitialDemoStore();
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(initial));
      return initial;
    }
    return parsed;
  } catch {
    return createInitialDemoStore();
  }
}

function persist(store: DemoPersistedStore) {
  memoryStore = store;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
  } catch {
    // Stockage local indisponible (quota ou navigation privée) — reste actif en mémoire
  }
  notifyListeners();
}

export function getDemoStore(): DemoPersistedStore {
  if (!memoryStore) {
    memoryStore = readFromStorage();
  }
  return memoryStore;
}

export function subscribeDemoStore(listener: Listener): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function appendAudit(
  store: DemoPersistedStore,
  author: AdminUser,
  target: string,
  actionType: AuditActionType,
  summary: string,
): AuditLogEntry[] {
  const entry: AuditLogEntry = {
    id: `audit-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    authorName: author.fullName,
    authorEmail: author.email,
    timestamp: new Date().toISOString(),
    target,
    actionType,
    summary,
    isDemo: true,
  };
  return [entry, ...store.auditLogs];
}

export function detectDeviceKind(): DeviceKind {
  if (typeof window === 'undefined') return 'Ordinateur';
  const w = window.innerWidth;
  if (w < 768) return 'Mobile';
  if (w < 1024) return 'Tablette';
  return 'Ordinateur';
}

export function recordDemoAnalyticsEvent(params: {
  kind: TrackedEventKind;
  path: string;
  formationSlug?: string;
  formationTitle?: string;
}): void {
  try {
    const store = getDemoStore();
    const event = {
      id: `live-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      kind: params.kind,
      timestamp: new Date().toISOString(),
      path: params.path,
      formationSlug: params.formationSlug,
      formationTitle: params.formationTitle,
      device: detectDeviceKind(),
      region: 'Visite locale (démonstration)',
      isDemoSeed: false,
    };
    const nextStore: DemoPersistedStore = {
      ...store,
      analyticsEvents: [event, ...store.analyticsEvents].slice(0, 6000),
    };
    persist(nextStore);
  } catch {
    // Une erreur d'analyse ne doit jamais bloquer l'expérience visiteur
  }
}

export function logAdminEvent(
  author: AdminUser,
  target: string,
  actionType: AuditActionType,
  summary: string,
): void {
  const store = getDemoStore();
  persist({
    ...store,
    auditLogs: appendAudit(store, author, target, actionType, summary),
  });
}

export function saveFormationDraft(
  formationId: string,
  formationTitle: string,
  fields: EditableFormationFields,
  author: AdminUser = DEMO_ADMIN_USER,
): void {
  const store = getDemoStore();
  const current = store.formations[formationId];
  if (!current) return;

  persist({
    ...store,
    formations: {
      ...store.formations,
      [formationId]: {
        ...current,
        draft: { ...fields },
        updatedAt: new Date().toISOString(),
        updatedBy: author.fullName,
      },
    },
    auditLogs: appendAudit(
      store,
      author,
      `Formation : ${formationTitle}`,
      'brouillon',
      'Enregistrement des modifications en brouillon (non encore visibles du public).',
    ),
  });
}

export function publishFormationChanges(
  formationId: string,
  formationTitle: string,
  fields: EditableFormationFields,
  author: AdminUser = DEMO_ADMIN_USER,
): void {
  const store = getDemoStore();
  const current = store.formations[formationId];
  if (!current) return;

  persist({
    ...store,
    formations: {
      ...store.formations,
      [formationId]: {
        ...current,
        published: { ...fields },
        draft: null,
        updatedAt: new Date().toISOString(),
        updatedBy: author.fullName,
      },
    },
    auditLogs: appendAudit(
      store,
      author,
      `Formation : ${formationTitle}`,
      'publication',
      'Publication des modifications sur le site vitrine public.',
    ),
  });
}

export function discardFormationDraft(
  formationId: string,
  formationTitle: string,
  author: AdminUser = DEMO_ADMIN_USER,
): void {
  const store = getDemoStore();
  const current = store.formations[formationId];
  if (!current) return;

  persist({
    ...store,
    formations: {
      ...store.formations,
      [formationId]: {
        ...current,
        draft: null,
        updatedAt: new Date().toISOString(),
        updatedBy: author.fullName,
      },
    },
    auditLogs: appendAudit(
      store,
      author,
      `Formation : ${formationTitle}`,
      'annulation',
      'Annulation du brouillon non publié.',
    ),
  });
}

export function updateCarouselConfig(
  items: CarouselItemConfig[],
  intervalSeconds: number,
  author: AdminUser = DEMO_ADMIN_USER,
): void {
  const store = getDemoStore();
  const safeInterval = clampCarouselInterval(intervalSeconds);
  const normalizedItems = [...items]
    .sort((a, b) => a.order - b.order)
    .map((item, idx) => ({ ...item, order: idx + 1 }));

  const activeCount = normalizedItems.filter((item) => item.enabled).length;

  persist({
    ...store,
    carousel: {
      items: normalizedItems,
      intervalSeconds: safeInterval,
      updatedAt: new Date().toISOString(),
    },
    auditLogs: appendAudit(
      store,
      author,
      'Carrousel « Formations à la une »',
      'carrousel',
      `Mise à jour : ${activeCount} formation(s) active(s), durée d'affichage réglée sur ${safeInterval} s.`,
    ),
  });
}

export function updateSiteSettings(
  nextSettings: Omit<SiteSettings, 'updatedAt' | 'externalPlatformApiConnected'>,
  actionType: 'coordonnees' | 'lien_inscription' = 'coordonnees',
  author: AdminUser = DEMO_ADMIN_USER,
): void {
  const store = getDemoStore();
  persist({
    ...store,
    settings: {
      ...store.settings,
      ...nextSettings,
      updatedAt: new Date().toISOString(),
    },
    auditLogs: appendAudit(
      store,
      author,
      actionType === 'lien_inscription' ? 'Liens d’inscription' : 'Coordonnées officielles',
      actionType,
      actionType === 'lien_inscription'
        ? 'Mise à jour du lien général d’inscription.'
        : 'Mise à jour des coordonnées de contact de l’établissement.',
    ),
  });
}

export function saveAnnouncement(
  announcement: Omit<ManagedAnnouncement, 'updatedAt'>,
  isNew: boolean,
  author: AdminUser = DEMO_ADMIN_USER,
): void {
  const store = getDemoStore();
  const record: ManagedAnnouncement = {
    ...announcement,
    updatedAt: new Date().toISOString(),
  };

  const nextAnnouncements = isNew
    ? [record, ...store.announcements]
    : store.announcements.map((item) => (item.id === record.id ? record : item));

  persist({
    ...store,
    announcements: nextAnnouncements,
    auditLogs: appendAudit(
      store,
      author,
      `Annonce : ${record.title}`,
      'annonce',
      `${isNew ? 'Création' : 'Mise à jour'} avec le statut « ${record.status === 'publie' ? 'Publié' : 'Brouillon'} ».`,
    ),
  });
}

export function resetDemoStore(author: AdminUser = DEMO_ADMIN_USER): void {
  const fresh = createInitialDemoStore();
  const withResetLog: DemoPersistedStore = {
    ...fresh,
    auditLogs: [
      {
        id: `audit-reset-${Date.now()}`,
        authorName: author.fullName,
        authorEmail: author.email,
        timestamp: new Date().toISOString(),
        target: 'Environnement de démonstration',
        actionType: 'reinitialisation',
        summary: 'Réinitialisation complète des données fictives de démonstration.',
        isDemo: true,
      },
      ...fresh.auditLogs,
    ],
  };
  persist(withResetLog);
}
