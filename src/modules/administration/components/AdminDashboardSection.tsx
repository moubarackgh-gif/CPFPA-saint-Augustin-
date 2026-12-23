import { useEffect, useMemo, useState } from 'react';
import { Check, Copy, FileDown, MessageCircle } from 'lucide-react';
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { computeDashboardSnapshot } from '../../analytics/analyticsService';
import { listRealAnalyticsEvents } from '../../analytics/analyticsSupabaseRepository';
import { exportAnalyticsPdfReport } from '../../analytics/pdfReportService';
import { getAdminOverviewCounts, type AdminOverviewCounts } from '../adminSupabaseRepository';
import { buildSiteWhatsappShareUrl, copyTextToClipboard, getPublicSiteOrigin } from '../../integrations/shareService';
import type { AdminUser, AnalyticsPeriod, StoredAnalyticsEvent } from '../../../types/admin';
import { Button } from '../../../components/ui/Button';

interface AdminDashboardSectionProps {
  user: AdminUser;
  storeVersion: number;
  onNavigateStatistics: () => void;
}

const PERIOD_OPTIONS: Array<{ value: AnalyticsPeriod; label: string }> = [
  { value: 'today', label: "Aujourd'hui" },
  { value: '7d', label: '7 jours' },
  { value: '30d', label: '30 jours' },
  { value: 'year', label: '12 mois' },
];

export function AdminDashboardSection({ user, storeVersion, onNavigateStatistics }: AdminDashboardSectionProps) {
  void user;
  const [period, setPeriod] = useState<AnalyticsPeriod>('30d');
  const [events, setEvents] = useState<StoredAnalyticsEvent[]>([]);
  const [counts, setCounts] = useState<AdminOverviewCounts | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [copiedSite, setCopiedSite] = useState(false);
  const [pdfNotice, setPdfNotice] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);
    Promise.all([listRealAnalyticsEvents(), getAdminOverviewCounts()])
      .then(([analytics, overview]) => {
        if (!active) return;
        setEvents(analytics);
        setCounts(overview);
      })
      .catch((reason) => {
        if (active) setError(reason instanceof Error ? reason.message : 'Chargement du tableau de bord impossible.');
      })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [storeVersion]);

  const snapshot = useMemo(() => computeDashboardSnapshot(period, events), [period, events]);

  async function handleCopySite() {
    const copied = await copyTextToClipboard(getPublicSiteOrigin());
    if (copied) {
      setCopiedSite(true);
      window.setTimeout(() => setCopiedSite(false), 2200);
    }
  }

  function handleExportPdf() {
    const fileName = exportAnalyticsPdfReport(snapshot);
    setPdfNotice(`Rapport téléchargé : ${fileName}. Les chiffres proviennent des événements enregistrés.`);
    window.setTimeout(() => setPdfNotice(null), 4500);
  }

  const cards = [
    { label: 'Formations enregistrées', value: counts?.formations ?? 0 },
    { label: 'Formations publiées', value: counts?.publishedFormations ?? 0 },
    { label: 'Centres enregistrés', value: counts?.centres ?? 0 },
    { label: 'Messages reçus', value: counts?.messages ?? 0 },
    { label: 'Nouveaux messages', value: counts?.newMessages ?? 0 },
    { label: 'Pages vues sur la période', value: snapshot.current.pageViews },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col xl:flex-row xl:items-end xl:justify-between gap-4">
        <div className="space-y-1">
          <h1 className="font-display font-bold text-2xl md:text-3xl text-[var(--color-brand-950)] tracking-tight">Tableau de bord</h1>
          <p className="text-sm text-[var(--color-text-secondary)]">Vue d’ensemble des contenus publiés, des demandes et de l’activité mesurée du site.</p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <select aria-label="Période des statistiques" value={period} onChange={(event) => setPeriod(event.target.value as AnalyticsPeriod)} className="min-h-[40px] px-3 text-sm rounded-[var(--radius-md)] border border-[var(--color-border-strong)] bg-white">
            {PERIOD_OPTIONS.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
          </select>
          <Button variant="secondary" size="sm" onClick={handleCopySite}>
            {copiedSite ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            <span>{copiedSite ? 'Lien copié' : 'Copier le lien du site'}</span>
          </Button>
          <a href={buildSiteWhatsappShareUrl()} target="_blank" rel="noreferrer" className="inline-flex items-center justify-center gap-2 px-4 py-2 text-sm font-medium rounded-[var(--radius-md)] border border-[var(--color-border-strong)] bg-white text-[var(--color-brand-900)] min-h-[40px]">
            <MessageCircle className="w-4 h-4" /><span>Partager sur WhatsApp</span>
          </a>
          <Button variant="primary" size="sm" onClick={handleExportPdf}><FileDown className="w-4 h-4" /><span>Exporter PDF</span></Button>
        </div>
      </div>

      {pdfNotice && <p role="status" className="rounded-[var(--radius-md)] bg-[var(--color-brand-50)] border border-[var(--color-border)] px-4 py-2.5 text-sm">{pdfNotice}</p>}
      {error && <p role="alert" className="rounded-[var(--radius-md)] border border-red-200 bg-red-50 p-3 text-sm text-red-800">{error}</p>}

      {loading ? (
        <p role="status" className="bg-white rounded-[var(--radius-lg)] p-8 text-center text-sm text-[var(--color-text-secondary)]">Chargement des données réelles…</p>
      ) : (
        <>
          <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
            {cards.map((card) => (
              <div key={card.label} className="bg-white border border-[var(--color-border)] rounded-[var(--radius-lg)] p-4 space-y-1.5">
                <p className="text-xs text-[var(--color-text-muted)]">{card.label}</p>
                <p className="font-display font-bold text-2xl text-[var(--color-brand-950)] tabular-nums">{card.value.toLocaleString('fr-FR')}</p>
              </div>
            ))}
          </div>

          <section className="bg-white border border-[var(--color-border)] rounded-[var(--radius-lg)] p-5 md:p-6 space-y-4">
            <div className="flex items-center justify-between gap-3 flex-wrap">
              <div>
                <h2 className="font-display font-semibold text-base text-[var(--color-brand-950)]">Activité du site</h2>
                <p className="text-xs text-[var(--color-text-muted)]">Pages vues et clics d’inscription mesurés sur {snapshot.periodLabel.toLocaleLowerCase?.() ?? snapshot.periodLabel}.</p>
              </div>
              <button type="button" onClick={onNavigateStatistics} className="text-xs font-medium text-[var(--color-brand-800)] hover:text-[var(--color-accent-700)]">Voir les statistiques détaillées →</button>
            </div>
            {snapshot.current.pageViews === 0 ? (
              <p className="py-8 text-center text-sm text-[var(--color-text-muted)]">Aucune visite enregistrée sur cette période. Les statistiques apparaîtront au fil des visites réelles.</p>
            ) : (
              <div className="h-[280px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={snapshot.trendSeries} margin={{ top: 10, right: 12, left: -12, bottom: 0 }}>
                    <defs>
                      <linearGradient id="realViewsFill" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#0f2942" stopOpacity={0.2} /><stop offset="95%" stopColor="#0f2942" stopOpacity={0.01} /></linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#526277' }} />
                    <YAxis tick={{ fontSize: 11, fill: '#526277' }} allowDecimals={false} />
                    <Tooltip />
                    <Area type="monotone" dataKey="visiteurs" name="Pages vues" stroke="#0f2942" strokeWidth={2} fill="url(#realViewsFill)" />
                    <Area type="monotone" dataKey="clicsInscription" name="Clics d’inscription" stroke="#b45d10" strokeWidth={2} fillOpacity={0.08} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            )}
            <p className="text-xs text-[var(--color-text-muted)]">Les clics d’inscription sont des intentions de redirection, pas des inscriptions confirmées. Les inscriptions confirmées nécessitent un accès autorisé à la plateforme d’inscription.</p>
          </section>
        </>
      )}
    </div>
  );
}
