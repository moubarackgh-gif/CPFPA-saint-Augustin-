import { appConfig } from '../../app/config';
import { supabaseClient } from '../../lib/supabaseClient';
import type { StoredAnalyticsEvent, TrackedEventKind } from '../../types/admin';

interface AnalyticsRow {
  id: string;
  kind: string;
  path: string;
  formation_slug: string | null;
  device_kind: string;
  approx_region: string | null;
  occurred_at: string;
}

export async function listRealAnalyticsEvents(): Promise<StoredAnalyticsEvent[]> {
  if (!supabaseClient || !appConfig.supabaseUrl || !appConfig.supabaseAnonKey) {
    throw new Error('La connexion Supabase est indisponible.');
  }
  const { data, error } = await supabaseClient.auth.getSession();
  if (error || !data.session?.access_token) {
    throw new Error('Session du Directeur général expirée. Reconnecte-toi.');
  }

  const url = new URL('/rest/v1/analytics_events', appConfig.supabaseUrl);
  url.searchParams.set('select', 'id,kind,path,formation_slug,device_kind,approx_region,occurred_at');
  url.searchParams.set('order', 'occurred_at.desc');
  url.searchParams.set('limit', '10000');

  const response = await fetch(url, {
    headers: {
      apikey: appConfig.supabaseAnonKey,
      Authorization: `Bearer ${data.session.access_token}`,
    },
  });
  if (!response.ok) {
    throw new Error(`Lecture des statistiques refusée (${response.status}).`);
  }

  const rows = await response.json() as AnalyticsRow[];
  const allowed = new Set<TrackedEventKind>([
    'page_view', 'formation_view', 'registration_click', 'whatsapp_click', 'email_click',
  ]);
  return rows.flatMap((row) => {
    if (!allowed.has(row.kind as TrackedEventKind)) return [];
    const device = row.device_kind === 'Tablette' || row.device_kind === 'Ordinateur'
      ? row.device_kind
      : 'Mobile';
    return [{
      id: row.id,
      kind: row.kind as TrackedEventKind,
      timestamp: row.occurred_at,
      path: row.path,
      formationSlug: row.formation_slug ?? undefined,
      formationTitle: row.formation_slug ?? undefined,
      device,
      region: row.approx_region ?? 'Non renseignée',
      isDemoSeed: false,
    }];
  });
}
