import { useEffect, useState } from 'react';
import type { AuditActionType } from '../../../types/admin';
import { listAdminAuditLogs } from '../adminSupabaseRepository';

const ACTION_LABELS: Record<AuditActionType, string> = {
  connexion: 'Connexion', brouillon: 'Brouillon', publication: 'Publication',
  annulation: 'Annulation', carrousel: 'Carrousel', coordonnees: 'Coordonnées',
  annonce: 'Annonce', lien_inscription: 'Lien d’inscription',
  reinitialisation: 'Réinitialisation', export_pdf: 'Export PDF',
};

interface Props { storeVersion: number; }
export function AdminAuditHistorySection({ storeVersion }: Props) {
  void storeVersion;
  const [logs, setLogs] = useState<Array<{
    id: string; actor_name: string; actor_email: string; target: string;
    action_type: string; summary: string; created_at: string;
  }>>([]);
  const [filterType, setFilterType] = useState<AuditActionType | 'tous'>('tous');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    void listAdminAuditLogs().then((rows) => {
      if (active) { setLogs(rows); setError(null); }
    }).catch((reason) => {
      if (active) setError(reason instanceof Error ? reason.message : 'Chargement du journal impossible.');
    }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  const filtered = filterType === 'tous' ? logs : logs.filter((entry) => entry.action_type === filterType);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div className="space-y-1"><h1 className="font-display font-bold text-2xl md:text-3xl text-[var(--color-brand-950)]">Historique des modifications</h1><p className="text-sm text-[var(--color-text-secondary)]">Journal serveur en lecture seule : les entrées sont conservées dans Supabase.</p></div>
        <select aria-label="Filtrer par nature d'action" value={filterType} onChange={(e) => setFilterType(e.target.value as AuditActionType | 'tous')} className="min-h-[40px] px-3 text-sm rounded-[var(--radius-md)] border border-[var(--color-border-strong)] bg-white">
          <option value="tous">Toutes les actions ({logs.length})</option>
          {(Object.keys(ACTION_LABELS) as AuditActionType[]).map((key) => <option key={key} value={key}>{ACTION_LABELS[key]}</option>)}
        </select>
      </div>
      {error && <p role="alert" className="rounded-[var(--radius-md)] border border-red-200 bg-red-50 p-3 text-sm text-red-800">{error}</p>}
      <div className="bg-white border border-[var(--color-border)] rounded-[var(--radius-lg)] overflow-x-auto">
        {loading ? <p className="p-8 text-sm text-[var(--color-text-secondary)]">Chargement du journal…</p> : filtered.length === 0 ? <p className="p-10 text-center text-sm text-[var(--color-text-muted)]">Aucune action enregistrée dans le journal Supabase.</p> : (
          <table className="w-full text-sm min-w-[680px]">
            <thead><tr className="border-b border-[var(--color-border)] bg-[var(--color-bg-page)] text-xs text-[var(--color-text-muted)]"><th className="py-3 px-4 text-left font-medium">Date &amp; heure</th><th className="py-3 px-4 text-left font-medium">Auteur</th><th className="py-3 px-4 text-left font-medium">Action</th><th className="py-3 px-4 text-left font-medium">Élément concerné</th><th className="py-3 px-4 text-left font-medium">Détail</th></tr></thead>
            <tbody className="divide-y divide-[var(--color-border)]">{filtered.map((entry) => <tr key={entry.id} className="align-top">
              <td className="py-3 px-4 text-xs text-[var(--color-text-muted)] whitespace-nowrap">{new Date(entry.created_at).toLocaleString('fr-FR')}</td>
              <td className="py-3 px-4 text-xs font-medium whitespace-nowrap">{entry.actor_name}</td>
              <td className="py-3 px-4 text-xs font-semibold text-[var(--color-accent-700)] whitespace-nowrap">{ACTION_LABELS[entry.action_type as AuditActionType] ?? entry.action_type}</td>
              <td className="py-3 px-4 text-xs font-medium">{entry.target}</td><td className="py-3 px-4 text-xs text-[var(--color-text-secondary)] max-w-sm">{entry.summary}</td>
            </tr>)}</tbody>
          </table>
        )}
      </div>
    </div>
  );
}
