import {
  Check,
  Copy,
  FileDown,
  Info,
  MessageCircle,
  TrendingDown,
  TrendingUp,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { computeDashboardSnapshot } from '../../analytics/analyticsService';
import { exportAnalyticsPdfReport } from '../../analytics/pdfReportService';
import {
  buildSiteWhatsappShareUrl,
  copyTextToClipboard,
  getPublicSiteOrigin,
} from '../../integrations/shareService';
import { logAdminEvent } from '../../../repositories/demo/demoStore';
import type { AdminUser, AnalyticsPeriod } from '../../../types/admin';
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
  { value: 'year', label: 'Année' },
];

function computeDelta(current: number, previous: number): { label: string; positive: boolean } | null {
  if (previous === 0) return null;
  const pct = Math.round(((current - previous) / previous) * 100);
  return {
    label: `${pct >= 0 ? '+' : ''}${pct} %`,
    positive: pct >= 0,
  };
}

export function AdminDashboardSection({
  user,
  storeVersion,
  onNavigateStatistics,
}: AdminDashboardSectionProps) {
  const [period, setPeriod] = useState<AnalyticsPeriod>('30d');
  const [copiedSite, setCopiedSite] = useState(false);
  const [pdfNotice, setPdfNotice] = useState<string | null>(null);

  const snapshot = useMemo(
    () => computeDashboardSnapshot(period),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [period, storeVersion],
  );

  const visitorDelta =
    period === 'year'
      ? null
      : computeDelta(snapshot.current.visitors, snapshot.previous.visitors);
  const regClickDelta =
    period === 'year'
      ? null
      : computeDelta(snapshot.current.registrationClicks, snapshot.previous.registrationClicks);

  async function handleCopySite() {
    const ok = await copyTextToClipboard(getPublicSiteOrigin());
    if (ok) {
      setCopiedSite(true);
      window.setTimeout(() => setCopiedSite(false), 2500);
    }
  }

  function handleExportPdf() {
    const fileName = exportAnalyticsPdfReport(snapshot);
    logAdminEvent(
      user,
      `Rapport PDF (${snapshot.periodLabel})`,
      'export_pdf',
      `Export du rapport de démonstration : ${fileName}.`,
    );
    setPdfNotice(`Rapport téléchargé : ${fileName} (données fictives clairement identifiées).`);
    window.setTimeout(() => setPdfNotice(null), 5000);
  }

  return (
    <div className="space-y-6">
      {/* En-tête et actions rapides */}
      <div className="flex flex-col xl:flex-row xl:items-end xl:justify-between gap-4">
        <div className="space-y-1">
          <h1 className="font-display font-bold text-2xl md:text-3xl text-[var(--color-brand-950)] tracking-tight">
            Tableau de bord
          </h1>
          <p className="text-sm text-[var(--color-text-secondary)]">
            Statistiques fictives de démonstration — ne représentent pas des résultats réels en production.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* Filtre période */}
          <div
            className="inline-flex items-center gap-1 p-1 bg-[var(--color-bg-subtle)] rounded-[var(--radius-md)] border border-[var(--color-border)]"
            role="group"
            aria-label="Filtrer par période"
          >
            {PERIOD_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                type="button"
                aria-pressed={period === opt.value}
                onClick={() => setPeriod(opt.value)}
                className={`px-3 py-1.5 text-xs font-medium rounded-[var(--radius-sm)] whitespace-nowrap cursor-pointer min-h-[34px] transition-colors ${
                  period === opt.value
                    ? 'bg-white text-[var(--color-brand-950)] shadow-xs'
                    : 'text-[var(--color-text-secondary)] hover:text-[var(--color-brand-950)]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <Button variant="secondary" size="sm" onClick={handleCopySite}>
            {copiedSite ? <Check className="w-4 h-4" aria-hidden="true" /> : <Copy className="w-4 h-4" aria-hidden="true" />}
            <span>{copiedSite ? 'Lien copié' : 'Copier le lien'}</span>
          </Button>

          <a
            href={buildSiteWhatsappShareUrl()}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center justify-center gap-2 px-4 py-2 text-sm font-medium rounded-[var(--radius-md)] border border-[var(--color-border-strong)] bg-white text-[var(--color-brand-900)] hover:bg-[var(--color-brand-50)] whitespace-nowrap min-h-[40px] transition-colors"
          >
            <MessageCircle className="w-4 h-4" aria-hidden="true" />
            <span>Partager WhatsApp</span>
          </a>

          <Button variant="primary" size="sm" onClick={handleExportPdf}>
            <FileDown className="w-4 h-4" aria-hidden="true" />
            <span>Exporter PDF</span>
          </Button>
        </div>
      </div>

      {pdfNotice && (
        <div className="rounded-[var(--radius-md)] bg-[var(--color-brand-50)] border border-[var(--color-border)] px-4 py-2.5 text-sm text-[var(--color-brand-900)]">
          {pdfNotice}
        </div>
      )}

      {/* Distinction obligatoire des 3 indicateurs d'inscription */}
      <section className="bg-white border border-[var(--color-border)] rounded-[var(--radius-lg)] p-5 md:p-6 space-y-4">
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div>
            <h2 className="font-display font-semibold text-base text-[var(--color-brand-950)]">
              Distinction obligatoire : visites, clics et inscriptions confirmées
            </h2>
            <p className="text-xs text-[var(--color-text-muted)] mt-0.5">
              Un clic sur « S’inscrire » ne constitue jamais une inscription confirmée.
            </p>
          </div>
          <span className="text-xs font-medium text-[var(--color-accent-700)]">
            Période : {snapshot.periodLabel} · Données fictives
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 pt-3 border-t border-[var(--color-border)]">
          <div className="space-y-1">
            <p className="text-xs font-medium text-[var(--color-text-muted)]">1. Visites du site (est.)</p>
            <p className="font-display font-bold text-3xl text-[var(--color-brand-950)] tabular-nums">
              {snapshot.current.visitors.toLocaleString('fr-FR')}
            </p>
            {visitorDelta ? (
              <p className={`text-xs inline-flex items-center gap-1 tabular-nums ${visitorDelta.positive ? 'text-[var(--color-success-text)]' : 'text-[var(--color-danger-text)]'}`}>
                {visitorDelta.positive ? <TrendingUp className="w-3.5 h-3.5" aria-hidden="true" /> : <TrendingDown className="w-3.5 h-3.5" aria-hidden="true" />}
                <span>{visitorDelta.label} {snapshot.comparisonLabel}</span>
              </p>
            ) : (
              <p className="text-xs text-[var(--color-text-muted)]">{snapshot.comparisonLabel}</p>
            )}
          </div>

          <div className="space-y-1 md:border-l md:border-[var(--color-border)] md:pl-5">
            <p className="text-xs font-medium text-[var(--color-text-muted)]">2. Clics sur « S’inscrire »</p>
            <p className="font-display font-bold text-3xl text-[var(--color-accent-700)] tabular-nums">
              {snapshot.current.registrationClicks.toLocaleString('fr-FR')}
            </p>
            {regClickDelta ? (
              <p className={`text-xs inline-flex items-center gap-1 tabular-nums ${regClickDelta.positive ? 'text-[var(--color-success-text)]' : 'text-[var(--color-danger-text)]'}`}>
                {regClickDelta.positive ? <TrendingUp className="w-3.5 h-3.5" aria-hidden="true" /> : <TrendingDown className="w-3.5 h-3.5" aria-hidden="true" />}
                <span>{regClickDelta.label} {snapshot.comparisonLabel}</span>
              </p>
            ) : (
              <p className="text-xs text-[var(--color-text-muted)]">Intentions de redirection</p>
            )}
          </div>

          <div className="space-y-1.5 md:border-l md:border-[var(--color-border)] md:pl-5">
            <p className="text-xs font-medium text-[var(--color-text-muted)]">3. Inscriptions confirmées</p>
            <p className="font-display font-semibold text-base text-[var(--color-brand-950)] leading-snug">
              Inscriptions confirmées : données non disponibles
            </p>
            <p className="text-xs text-[var(--color-text-muted)] flex items-start gap-1.5">
              <Info className="w-3.5 h-3.5 mt-0.5 shrink-0" aria-hidden="true" />
              <span>Aucune API autorisée n’est connectée à la plateforme d’inscription existante.</span>
            </p>
          </div>
        </div>
      </section>

      {/* Indicateurs temporels + interactions */}
      <div className="grid grid-cols-2 lg:grid-cols-6 gap-4">
        {[
          { label: "Visiteurs aujourd'hui", value: snapshot.todayVisitors },
          { label: 'Visiteurs · 7 jours', value: snapshot.weekVisitors },
          { label: 'Visiteurs · 30 jours', value: snapshot.monthVisitors },
          { label: 'Visiteurs · Année', value: snapshot.yearVisitors },
          { label: `Clics WhatsApp (${snapshot.periodLabel})`, value: snapshot.current.whatsappClicks },
          { label: `Clics e-mail (${snapshot.periodLabel})`, value: snapshot.current.emailClicks },
        ].map((kpi) => (
          <div
            key={kpi.label}
            className="bg-white border border-[var(--color-border)] rounded-[var(--radius-lg)] p-4 space-y-1.5"
          >
            <p className="text-xs text-[var(--color-text-muted)] leading-snug">{kpi.label}</p>
            <p className="font-display font-bold text-2xl text-[var(--color-brand-950)] tabular-nums">
              {kpi.value.toLocaleString('fr-FR')}
            </p>
          </div>
        ))}
      </div>

      {/* Graphique de tendance */}
      <section className="bg-white border border-[var(--color-border)] rounded-[var(--radius-lg)] p-5 md:p-6 space-y-4">
        <div className="flex items-center justify-between gap-4 flex-wrap">
          <div>
            <h2 className="font-display font-semibold text-base text-[var(--color-brand-950)]">
              Évolution des vues et clics d’inscription — {snapshot.periodLabel}
            </h2>
            <p className="text-xs text-[var(--color-text-muted)]">
              Données fictives générées localement, mises à jour lorsque vous naviguez sur le site.
            </p>
          </div>
          <button
            type="button"
            onClick={onNavigateStatistics}
            className="text-xs font-medium text-[var(--color-brand-800)] hover:text-[var(--color-accent-700)] cursor-pointer"
          >
            Voir l’analyse détaillée →
          </button>
        </div>

        <div className="h-[280px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={snapshot.trendSeries} margin={{ top: 10, right: 12, left: -12, bottom: 0 }}>
              <defs>
                <linearGradient id="fillVisiteurs" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#0f2942" stopOpacity={0.22} />
                  <stop offset="95%" stopColor="#0f2942" stopOpacity={0.01} />
                </linearGradient>
                <linearGradient id="fillClics" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#b45d10" stopOpacity={0.25} />
                  <stop offset="95%" stopColor="#b45d10" stopOpacity={0.01} />
                </linearGradient>
              </defs>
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
              <Area
                type="monotone"
                dataKey="visiteurs"
                name="Pages vues (démo)"
                stroke="#0f2942"
                strokeWidth={2}
                fillOpacity={1}
                fill="url(#fillVisiteurs)"
              />
              <Area
                type="monotone"
                dataKey="clicsInscription"
                name="Clics « S'inscrire »"
                stroke="#b45d10"
                strokeWidth={2}
                fillOpacity={1}
                fill="url(#fillClics)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </section>

      {/* Classements & répartitions */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white border border-[var(--color-border)] rounded-[var(--radius-lg)] p-5 md:p-6 space-y-4">
          <h2 className="font-display font-semibold text-base text-[var(--color-brand-950)]">
            Formations les plus consultées
          </h2>
          {snapshot.topFormations.length === 0 ? (
            <p className="text-sm text-[var(--color-text-muted)] py-6 text-center">
              Aucune consultation de fiche formation enregistrée sur cette période.
            </p>
          ) : (
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-[var(--color-border)] text-xs text-[var(--color-text-muted)]">
                  <th className="py-2 text-left font-medium">Formation</th>
                  <th className="py-2 text-right font-medium">Vues</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--color-border)]">
                {snapshot.topFormations.map((item) => (
                  <tr key={item.label}>
                    <td className="py-2.5 text-[var(--color-brand-950)]">{item.label}</td>
                    <td className="py-2.5 text-right font-semibold tabular-nums text-[var(--color-brand-900)]">
                      {item.count}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        <div className="bg-white border border-[var(--color-border)] rounded-[var(--radius-lg)] p-5 md:p-6 space-y-4">
          <h2 className="font-display font-semibold text-base text-[var(--color-brand-950)]">
            Pages les plus consultées
          </h2>
          {snapshot.topPages.length === 0 ? (
            <p className="text-sm text-[var(--color-text-muted)] py-6 text-center">
              Aucune vue de page enregistrée sur cette période.
            </p>
          ) : (
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-[var(--color-border)] text-xs text-[var(--color-text-muted)]">
                  <th className="py-2 text-left font-medium">Page</th>
                  <th className="py-2 text-right font-medium">Vues</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--color-border)]">
                {snapshot.topPages.map((item) => (
                  <tr key={item.label}>
                    <td className="py-2.5 text-[var(--color-text-secondary)] truncate max-w-[260px]">
                      {item.label}
                    </td>
                    <td className="py-2.5 text-right font-semibold tabular-nums text-[var(--color-brand-900)]">
                      {item.count}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        <div className="bg-white border border-[var(--color-border)] rounded-[var(--radius-lg)] p-5 md:p-6 space-y-4">
          <h2 className="font-display font-semibold text-base text-[var(--color-brand-950)]">
            Types d’appareils
          </h2>
          <div className="space-y-3">
            {snapshot.deviceBreakdown.map((dev) => {
              const total = snapshot.deviceBreakdown.reduce((sum, d) => sum + d.value, 0) || 1;
              const pct = Math.round((dev.value / total) * 100);
              return (
                <div key={dev.name} className="space-y-1">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-[var(--color-brand-950)]">{dev.name}</span>
                    <span className="tabular-nums text-[var(--color-text-muted)]">
                      {dev.value} ({pct} %)
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-[var(--color-bg-subtle)] overflow-hidden">
                    <div
                      className="h-full bg-[var(--color-brand-900)] rounded-full"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="bg-white border border-[var(--color-border)] rounded-[var(--radius-lg)] p-5 md:p-6 space-y-4">
          <h2 className="font-display font-semibold text-base text-[var(--color-brand-950)]">
            Provenance géographique approximative
          </h2>
          <p className="text-xs text-[var(--color-text-muted)] -mt-2">
            Estimation fictive par zone (aucune géolocalisation précise collectée).
          </p>
          <div className="space-y-2.5">
            {snapshot.regionBreakdown.map((reg) => (
              <div key={reg.name} className="flex items-center justify-between text-sm border-b border-[var(--color-border)] pb-2 last:border-b-0 last:pb-0">
                <span className="text-[var(--color-text-secondary)]">{reg.name}</span>
                <span className="font-medium tabular-nums text-[var(--color-brand-950)]">
                  {reg.value}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
