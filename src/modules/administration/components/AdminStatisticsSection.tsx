import { Check, Copy, FileDown, MessageCircle } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { DEMO_FORMATIONS } from '../../../data/demo/formations';
import { computeDashboardSnapshot } from '../../analytics/analyticsService';
import { listRealAnalyticsEvents } from '../../analytics/analyticsSupabaseRepository';
import { exportAnalyticsPdfReport } from '../../analytics/pdfReportService';
import {
  buildFormationPublicUrl,
  buildFormationWhatsappShareUrl,
  buildSiteWhatsappShareUrl,
  copyTextToClipboard,
  getPublicSiteOrigin,
} from '../../integrations/shareService';
import { logAdminEvent } from '../../../repositories/demo/demoStore';
import type { AdminUser, AnalyticsPeriod, StoredAnalyticsEvent } from '../../../types/admin';
import { Button } from '../../../components/ui/Button';

interface AdminStatisticsSectionProps {
  user: AdminUser;
  storeVersion: number;
}

export function AdminStatisticsSection({ user, storeVersion }: AdminStatisticsSectionProps) {
  const [period, setPeriod] = useState<AnalyticsPeriod>('30d');
  const [simulateEmpty, setSimulateEmpty] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [events, setEvents] = useState<StoredAnalyticsEvent[]>([]);
  const [loadingEvents, setLoadingEvents] = useState(true);
  const [eventsError, setEventsError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    setLoadingEvents(true);
    listRealAnalyticsEvents()
      .then((rows) => {
        if (active) setEvents(rows);
      })
      .catch((error) => {
        if (active) setEventsError(error instanceof Error ? error.message : 'Impossible de charger les statistiques.');
      })
      .finally(() => {
        if (active) setLoadingEvents(false);
      });
    return () => { active = false; };
  }, [storeVersion]);

  const snapshot = useMemo(
    () => computeDashboardSnapshot(period, simulateEmpty ? [] : events),
    [period, simulateEmpty, events],
  );

  async function handleCopy(id: string, value: string) {
    const ok = await copyTextToClipboard(value);
    if (ok) {
      setCopiedId(id);
      window.setTimeout(() => setCopiedId(null), 2200);
    }
  }

  function handleExport() {
    const fileName = exportAnalyticsPdfReport(snapshot);
    logAdminEvent(
      user,
      `Rapport statistiques (${snapshot.periodLabel})`,
      'export_pdf',
      `Génération du rapport PDF : ${fileName}.`,
    );
  }

  const comparisonRows = [
    {
      metric: 'Visiteurs estimés',
      current: snapshot.current.visitors,
      previous: snapshot.previous.visitors,
    },
    {
      metric: 'Pages vues totales',
      current: snapshot.current.pageViews,
      previous: snapshot.previous.pageViews,
    },
    {
      metric: 'Clics sur « S’inscrire »',
      current: snapshot.current.registrationClicks,
      previous: snapshot.previous.registrationClicks,
    },
    {
      metric: 'Clics WhatsApp',
      current: snapshot.current.whatsappClicks,
      previous: snapshot.previous.whatsappClicks,
    },
    {
      metric: 'Clics e-mail',
      current: snapshot.current.emailClicks,
      previous: snapshot.previous.emailClicks,
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
        <div className="space-y-1">
          <h1 className="font-display font-bold text-2xl md:text-3xl text-[var(--color-brand-950)] tracking-tight">
            Statistiques &amp; Promotion
          </h1>
          <p className="text-sm text-[var(--color-text-secondary)]">
            Comparaison entre deux périodes, export PDF mensuel et outils de partage des formations.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <select
            aria-label="Sélectionner la période"
            value={period}
            onChange={(e) => setPeriod(e.target.value as AnalyticsPeriod)}
            className="min-h-[40px] px-3 text-sm rounded-[var(--radius-md)] border border-[var(--color-border-strong)] bg-white"
          >
            <option value="today">Aujourd’hui vs hier</option>
            <option value="7d">7 derniers jours vs 7 précédents</option>
            <option value="30d">30 derniers jours vs 30 précédents</option>
            <option value="year">Année (comparaison N-1 non dispo)</option>
          </select>

          <Button variant="secondary" size="sm" onClick={() => setSimulateEmpty((v) => !v)}>
            {simulateEmpty ? 'Afficher les données réelles' : 'Tester l’état vide'}
          </Button>

          <Button variant="primary" size="sm" onClick={handleExport}>
            <FileDown className="w-4 h-4" aria-hidden="true" />
            <span>Exporter PDF</span>
          </Button>
        </div>
      </div>

      {loadingEvents ? (
        <div className="bg-white border border-[var(--color-border)] rounded-[var(--radius-lg)] p-8 text-center text-sm text-[var(--color-text-secondary)]" role="status">Chargement des statistiques réelles…</div>
      ) : eventsError ? (
        <div className="bg-white border border-amber-200 rounded-[var(--radius-lg)] p-6 text-sm text-amber-800">{eventsError}</div>
      ) : snapshot.current.pageViews === 0 ? (
        <div className="bg-white border border-[var(--color-border)] rounded-[var(--radius-lg)] p-10 text-center space-y-3">
          <h2 className="font-display font-semibold text-lg text-[var(--color-brand-950)]">
            Aucune donnée statistique disponible
          </h2>
          <p className="text-sm text-[var(--color-text-secondary)] max-w-md mx-auto">
            Lorsqu’aucun événement n’est enregistré sur la période sélectionnée, cet état vide s’affiche au lieu d’inventer des résultats.
          </p>
          {simulateEmpty && (
            <Button variant="secondary" size="sm" onClick={() => setSimulateEmpty(false)}>
              Revenir aux données de démonstration
            </Button>
          )}
        </div>
      ) : (
        <>
          {/* Comparaison de deux périodes */}
          <div className="bg-white border border-[var(--color-border)] rounded-[var(--radius-lg)] p-5 md:p-6 space-y-4 overflow-x-auto">
            <h2 className="font-display font-semibold text-base text-[var(--color-brand-950)]">
              Comparaison : {snapshot.periodLabel} ({snapshot.comparisonLabel})
            </h2>
            <table className="w-full text-sm min-w-[520px]">
              <thead>
                <tr className="border-b border-[var(--color-border)] text-xs text-[var(--color-text-muted)]">
                  <th className="py-2.5 text-left font-medium">Indicateur</th>
                  <th className="py-2.5 text-right font-medium">Période actuelle</th>
                  <th className="py-2.5 text-right font-medium">Période précédente</th>
                  <th className="py-2.5 text-right font-medium">Écart</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--color-border)]">
                {comparisonRows.map((row) => {
                  const diff = row.current - row.previous;
                  return (
                    <tr key={row.metric}>
                      <td className="py-3 text-[var(--color-brand-950)]">{row.metric}</td>
                      <td className="py-3 text-right font-semibold tabular-nums">
                        {row.current.toLocaleString('fr-FR')}
                      </td>
                      <td className="py-3 text-right text-[var(--color-text-muted)] tabular-nums">
                        {period === 'year' ? 'Non disponible' : row.previous.toLocaleString('fr-FR')}
                      </td>
                      <td className="py-3 text-right tabular-nums">
                        {period === 'year' ? (
                          <span className="text-[var(--color-text-muted)]">—</span>
                        ) : (
                          <span className={diff >= 0 ? 'text-[var(--color-success-text)]' : 'text-[var(--color-danger-text)]'}>
                            {diff >= 0 ? '+' : ''}
                            {diff}
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
                <tr>
                  <td className="py-3 text-[var(--color-brand-950)] font-medium">
                    Inscriptions confirmées
                  </td>
                  <td className="py-3 text-right text-[var(--color-text-muted)]" colSpan={3}>
                    Données non disponibles (API externe non connectée)
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* Graphique formations les plus consultées */}
          <div className="bg-white border border-[var(--color-border)] rounded-[var(--radius-lg)] p-5 md:p-6 space-y-4">
            <h2 className="font-display font-semibold text-base text-[var(--color-brand-950)]">
              Consultations réelles par formation
            </h2>
            <div className="h-[280px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={snapshot.topFormations} margin={{ top: 10, right: 12, left: -12, bottom: 10 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#526277' }} />
                  <YAxis tick={{ fontSize: 11, fill: '#526277' }} allowDecimals={false} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#ffffff',
                      borderColor: '#e2e8f0',
                      borderRadius: '8px',
                      fontSize: '12px',
                    }}
                  />
                  <Bar dataKey="count" name="Vues réelles" fill="#0f2942" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </>
      )}

      <p className="text-xs text-[var(--color-text-muted)]">Les indicateurs ci-dessus proviennent des événements enregistrés dans Supabase. Les visiteurs sont estimés à partir des consultations ; les inscriptions confirmées restent indisponibles sans synchronisation avec la plateforme externe.</p>

      {/* Outils de communication et de promotion */}
      <section className="bg-white border border-[var(--color-border)] rounded-[var(--radius-lg)] p-5 md:p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h2 className="font-display font-semibold text-base text-[var(--color-brand-950)]">
              Communication et partage rapide
            </h2>
            <p className="text-xs text-[var(--color-text-muted)]">
              Copiez les liens directs ou partagez les formations sur WhatsApp.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button variant="secondary" size="sm" onClick={() => handleCopy('site', getPublicSiteOrigin())}>
              {copiedId === 'site' ? <Check className="w-4 h-4" aria-hidden="true" /> : <Copy className="w-4 h-4" aria-hidden="true" />}
              <span>{copiedId === 'site' ? 'Lien du site copié' : 'Copier le lien du site'}</span>
            </Button>
            <a
              href={buildSiteWhatsappShareUrl()}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center justify-center gap-2 px-4 py-2 text-sm font-medium rounded-[var(--radius-md)] bg-[var(--color-accent-600)] text-white hover:bg-[var(--color-accent-700)] min-h-[40px] transition-colors"
            >
              <MessageCircle className="w-4 h-4" aria-hidden="true" />
              <span>Partager le site</span>
            </a>
          </div>
        </div>

        <div className="divide-y divide-[var(--color-border)] border-t border-[var(--color-border)]">
          {DEMO_FORMATIONS.map((item) => (
            <div
              key={item.id}
              className="py-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 text-sm"
            >
              <div>
                <p className="font-medium text-[var(--color-brand-950)]">{item.title}</p>
                <p className="text-xs text-[var(--color-text-muted)]">
                  {item.category} · {item.duration}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => handleCopy(item.id, buildFormationPublicUrl(item.slug))}
                >
                  {copiedId === item.id ? (
                    <Check className="w-3.5 h-3.5" aria-hidden="true" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                  )}
                  <span>{copiedId === item.id ? 'Copié' : 'Copier'}</span>
                </Button>
                <a
                  href={buildFormationWhatsappShareUrl(item.title, item.slug, item.duration)}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium rounded-[var(--radius-md)] border border-[var(--color-border-strong)] text-[var(--color-brand-900)] hover:bg-[var(--color-brand-50)] min-h-[40px] transition-colors"
                >
                  <MessageCircle className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>WhatsApp</span>
                </a>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
