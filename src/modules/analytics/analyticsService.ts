import { appConfig } from '../../app/config';
import { supabaseClient } from '../../lib/supabaseClient';
import { getDemoStore, recordDemoAnalyticsEvent } from '../../repositories/demo/demoStore';
import type {
  AdminDashboardSnapshot,
  AnalyticsPeriod,
  BreakdownPoint,
  PeriodSummaryMetrics,
  StoredAnalyticsEvent,
  TopItemStat,
  TrendPoint,
} from '../../types/admin';
import type { AnalyticsEvent, AnalyticsEventName } from './types';

async function persistAnalyticsEvent(event: AnalyticsEvent) {
  if (!appConfig.analyticsEnabled || !appConfig.supabaseUrl || !appConfig.supabaseAnonKey) return;
  const kindMap: Partial<Record<AnalyticsEventName, string>> = {
    page_view: 'page_view',
    formation_view: 'formation_view',
    registration_intent: 'registration_click',
    whatsapp_click: 'whatsapp_click',
    email_click: 'email_click',
  };
  const kind = kindMap[event.name];
  if (!kind) return;
  const path = typeof event.payload?.path === 'string'
    ? event.payload.path.slice(0, 500)
    : event.name === 'formation_view' && typeof event.payload?.slug === 'string'
      ? `/formations/${event.payload.slug.slice(0, 160)}`
      : '/';
  if (path.startsWith('/administration') || path.startsWith('/directeurgénéral') || path.startsWith('/inscription-demo')) return;
  const ua = typeof navigator === 'undefined' ? '' : navigator.userAgent;
  const device_kind = /tablet|ipad/i.test(ua) ? 'Tablette' : /mobile|android|iphone/i.test(ua) ? 'Mobile' : 'Ordinateur';
  try {
    await fetch(new URL('/rest/v1/analytics_events', appConfig.supabaseUrl), {
      method: 'POST',
      headers: {
        apikey: appConfig.supabaseAnonKey,
        Authorization: `Bearer ${appConfig.supabaseAnonKey}`,
        'Content-Type': 'application/json',
        Prefer: 'return=minimal',
      },
      body: JSON.stringify({
        kind,
        path,
        formation_slug: typeof event.payload?.slug === 'string' ? event.payload.slug.slice(0, 160) : null,
        device_kind,
        approx_region: null,
        occurred_at: event.timestamp,
      }),
      keepalive: true,
    });
  } catch {
    // La collecte analytique reste non bloquante pour le site public.
  }
}

export function trackEvent(
  name: AnalyticsEventName,
  payload?: Record<string, string | number | boolean>,
): AnalyticsEvent {
  const event: AnalyticsEvent = {
    name,
    payload,
    timestamp: new Date().toISOString(),
  };

  void persistAnalyticsEvent(event);

  try {
    if (name === 'page_view' && typeof payload?.path === 'string') {
      // Évite de polluer les stats publiques lors de la navigation dans le back-office
      if (!payload.path.startsWith('/administration') && !payload.path.startsWith('/directeurgénéral') && !payload.path.startsWith('/inscription-demo')) {
        recordDemoAnalyticsEvent({
          kind: 'page_view',
          path: payload.path,
        });
      }
    } else if (name === 'formation_view' && typeof payload?.slug === 'string') {
      recordDemoAnalyticsEvent({
        kind: 'formation_view',
        path: `/formations/${payload.slug}`,
        formationSlug: payload.slug,
        formationTitle:
          typeof payload.title === 'string' ? payload.title : payload.slug,
      });
    } else if (name === 'whatsapp_click') {
      recordDemoAnalyticsEvent({
        kind: 'whatsapp_click',
        path: typeof payload?.path === 'string' ? payload.path : '/',
        formationSlug:
          typeof payload?.formationSlug === 'string' ? payload.formationSlug : undefined,
      });
    } else if (name === 'email_click') {
      recordDemoAnalyticsEvent({
        kind: 'email_click',
        path: typeof payload?.path === 'string' ? payload.path : '/',
      });
    }
  } catch {
    // Le suivi ne bloque jamais l'interface visiteur
  }

  if (appConfig.analyticsEnabled && import.meta.env.DEV) {
    void event;
  }

  return event;
}

function getPeriodWindow(period: AnalyticsPeriod, now: Date): {
  currentStart: number;
  currentEnd: number;
  prevStart: number;
  prevEnd: number;
  periodLabel: string;
  comparisonLabel: string;
} {
  const end = now.getTime();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const dayMs = 86_400_000;

  switch (period) {
    case 'today':
      return {
        currentStart: startOfToday,
        currentEnd: end,
        prevStart: startOfToday - dayMs,
        prevEnd: startOfToday,
        periodLabel: "Aujourd'hui",
        comparisonLabel: 'vs hier',
      };
    case '7d':
      return {
        currentStart: end - 7 * dayMs,
        currentEnd: end,
        prevStart: end - 14 * dayMs,
        prevEnd: end - 7 * dayMs,
        periodLabel: '7 derniers jours',
        comparisonLabel: 'vs 7 jours précédents',
      };
    case '30d':
      return {
        currentStart: end - 30 * dayMs,
        currentEnd: end,
        prevStart: end - 60 * dayMs,
        prevEnd: end - 30 * dayMs,
        periodLabel: '30 derniers jours',
        comparisonLabel: 'vs 30 jours précédents',
      };
    case 'year':
      return {
        currentStart: end - 365 * dayMs,
        currentEnd: end,
        prevStart: end - 730 * dayMs,
        prevEnd: end - 365 * dayMs,
        periodLabel: '12 derniers mois',
        comparisonLabel: 'vs année précédente (non disponible)',
      };
  }
}

function summarizeEvents(events: StoredAnalyticsEvent[]): PeriodSummaryMetrics {
  let pageViews = 0;
  let registrationClicks = 0;
  let whatsappClicks = 0;
  let emailClicks = 0;

  for (const ev of events) {
    if (ev.kind === 'page_view' || ev.kind === 'formation_view') {
      pageViews++;
    } else if (ev.kind === 'registration_click') {
      registrationClicks++;
    } else if (ev.kind === 'whatsapp_click') {
      whatsappClicks++;
    } else if (ev.kind === 'email_click') {
      emailClicks++;
    }
  }

  // Estimation prudente de visiteurs uniques à partir des vues (1 visiteur ~ 1.35 pages en démo)
  const visitors = pageViews === 0 ? 0 : Math.max(1, Math.round(pageViews / 1.35));

  return {
    visitors,
    pageViews,
    registrationClicks,
    whatsappClicks,
    emailClicks,
    confirmedRegistrationsAvailable: false,
    confirmedRegistrationsCount: null,
  };
}

function countBy(events: StoredAnalyticsEvent[], keyFn: (ev: StoredAnalyticsEvent) => string | null): TopItemStat[] {
  const counts = new Map<string, number>();
  for (const ev of events) {
    const key = keyFn(ev);
    if (!key) continue;
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  return Array.from(counts.entries())
    .map(([label, count]) => ({ label, count }))
    .sort((a, b) => b.count - a.count);
}

function buildBreakdown(events: StoredAnalyticsEvent[], field: 'device' | 'region'): BreakdownPoint[] {
  const counts = new Map<string, number>();
  for (const ev of events) {
    if (ev.kind !== 'page_view' && ev.kind !== 'formation_view') continue;
    const key = ev[field];
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  return Array.from(counts.entries())
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value);
}

function buildTrendSeries(events: StoredAnalyticsEvent[], period: AnalyticsPeriod, now: Date): TrendPoint[] {
  const dayMs = 86_400_000;

  if (period === 'today') {
    const buckets: TrendPoint[] = Array.from({ length: 6 }, (_, i) => {
      const startHour = i * 4;
      return {
        label: `${String(startHour).padStart(2, '0')}h`,
        visiteurs: 0,
        clicsInscription: 0,
      };
    });
    for (const ev of events) {
      const d = new Date(ev.timestamp);
      const idx = Math.min(5, Math.floor(d.getHours() / 4));
      if (ev.kind === 'page_view' || ev.kind === 'formation_view') buckets[idx].visiteurs++;
      if (ev.kind === 'registration_click') buckets[idx].clicsInscription++;
    }
    return buckets;
  }

  if (period === '7d') {
    const buckets: TrendPoint[] = [];
    const indexByDate = new Map<string, number>();
    for (let i = 6; i >= 0; i--) {
      const d = new Date(now.getTime() - i * dayMs);
      const key = `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
      indexByDate.set(key, buckets.length);
      buckets.push({
        label: d.toLocaleDateString('fr-FR', { weekday: 'short', day: '2-digit' }),
        visiteurs: 0,
        clicsInscription: 0,
      });
    }
    for (const ev of events) {
      const d = new Date(ev.timestamp);
      const key = `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
      const idx = indexByDate.get(key);
      if (idx === undefined) continue;
      if (ev.kind === 'page_view' || ev.kind === 'formation_view') buckets[idx].visiteurs++;
      if (ev.kind === 'registration_click') buckets[idx].clicsInscription++;
    }
    return buckets;
  }

  if (period === '30d') {
    const buckets: TrendPoint[] = [];
    const indexByDate = new Map<string, number>();
    for (let i = 29; i >= 0; i--) {
      const d = new Date(now.getTime() - i * dayMs);
      const key = `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
      indexByDate.set(key, buckets.length);
      buckets.push({
        label: d.toLocaleDateString('fr-FR', { day: '2-digit', month: 'short' }),
        visiteurs: 0,
        clicsInscription: 0,
      });
    }
    for (const ev of events) {
      const d = new Date(ev.timestamp);
      const key = `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
      const idx = indexByDate.get(key);
      if (idx === undefined) continue;
      if (ev.kind === 'page_view' || ev.kind === 'formation_view') buckets[idx].visiteurs++;
      if (ev.kind === 'registration_click') buckets[idx].clicsInscription++;
    }
    return buckets;
  }

  // Année : regroupement par mois
  const buckets: TrendPoint[] = [];
  const indexByMonth = new Map<string, number>();
  for (let i = 11; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const key = `${d.getFullYear()}-${d.getMonth()}`;
    indexByMonth.set(key, buckets.length);
    buckets.push({
      label: d.toLocaleDateString('fr-FR', { month: 'short', year: '2-digit' }),
      visiteurs: 0,
      clicsInscription: 0,
    });
  }
  for (const ev of events) {
    const d = new Date(ev.timestamp);
    const key = `${d.getFullYear()}-${d.getMonth()}`;
    const idx = indexByMonth.get(key);
    if (idx === undefined) continue;
    if (ev.kind === 'page_view' || ev.kind === 'formation_view') buckets[idx].visiteurs++;
    if (ev.kind === 'registration_click') buckets[idx].clicsInscription++;
  }
  return buckets;
}

export function computeDashboardSnapshot(
  period: AnalyticsPeriod,
  customEvents?: StoredAnalyticsEvent[],
): AdminDashboardSnapshot {
  const now = new Date();
  const events = customEvents ?? getDemoStore().analyticsEvents;
  const win = getPeriodWindow(period, now);
  const dayMs = 86_400_000;
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();

  const currentEvents: StoredAnalyticsEvent[] = [];
  const prevEvents: StoredAnalyticsEvent[] = [];

  let todayViews = 0;
  let weekViews = 0;
  let monthViews = 0;
  let yearViews = 0;

  for (const ev of events) {
    const ts = new Date(ev.timestamp).getTime();
    if (Number.isNaN(ts)) continue;

    if (ev.kind === 'page_view' || ev.kind === 'formation_view') {
      if (ts >= startOfToday) todayViews++;
      if (ts >= now.getTime() - 7 * dayMs) weekViews++;
      if (ts >= now.getTime() - 30 * dayMs) monthViews++;
      if (ts >= now.getTime() - 365 * dayMs) yearViews++;
    }

    if (ts >= win.currentStart && ts <= win.currentEnd) {
      currentEvents.push(ev);
    } else if (ts >= win.prevStart && ts < win.prevEnd) {
      prevEvents.push(ev);
    }
  }

  const pageEvents = currentEvents.filter(
    (ev) => ev.kind === 'page_view' || ev.kind === 'formation_view',
  );
  const formationEvents = currentEvents.filter(
    (ev) => ev.kind === 'formation_view' && Boolean(ev.formationTitle),
  );

  return {
    period,
    periodLabel: win.periodLabel,
    comparisonLabel: win.comparisonLabel,
    current: summarizeEvents(currentEvents),
    previous: summarizeEvents(prevEvents),
    todayVisitors: todayViews === 0 ? 0 : Math.max(1, Math.round(todayViews / 1.35)),
    weekVisitors: weekViews === 0 ? 0 : Math.max(1, Math.round(weekViews / 1.35)),
    monthVisitors: monthViews === 0 ? 0 : Math.max(1, Math.round(monthViews / 1.35)),
    yearVisitors: yearViews === 0 ? 0 : Math.max(1, Math.round(yearViews / 1.35)),
    topPages: countBy(pageEvents, (ev) => ev.path).slice(0, 6),
    topFormations: countBy(formationEvents, (ev) => ev.formationTitle ?? null).slice(0, 6),
    deviceBreakdown: buildBreakdown(currentEvents, 'device'),
    regionBreakdown: buildBreakdown(currentEvents, 'region').slice(0, 6),
    trendSeries: buildTrendSeries(currentEvents, period, now),
    isDemoData: customEvents === undefined,
  };
}
