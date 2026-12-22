import { useState } from 'react';
import { getDemoStore } from '../../../repositories/demo/demoStore';
import type { AuditActionType } from '../../../types/admin';

interface AdminAuditHistorySectionProps {
  storeVersion: number;
}

const ACTION_LABELS: Record<AuditActionType, string> = {
  connexion: 'Connexion',
  brouillon: 'Brouillon',
  publication: 'Publication',
  annulation: 'Annulation',
  carrousel: 'Carrousel',
  coordonnees: 'Coordonnées',
  annonce: 'Annonce',
  lien_inscription: 'Lien d’inscription',
  reinitialisation: 'Réinitialisation',
  export_pdf: 'Export PDF',
};

export function AdminAuditHistorySection({ storeVersion }: AdminAuditHistorySectionProps) {
  void storeVersion;
  const logs = getDemoStore().auditLogs;
  const [filterType, setFilterType] = useState<AuditActionType | 'tous'>('tous');

  const filtered =
    filterType === 'tous' ? logs : logs.filter((entry) => entry.actionType === filterType);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div className="space-y-1">
          <h1 className="font-display font-bold text-2xl md:text-3xl text-[var(--color-brand-950)] tracking-tight">
            Historique des modifications
          </h1>
          <p className="text-sm text-[var(--color-text-secondary)]">
            Journal en lecture seule (ajout uniquement) : les entrées ne sont ni modifiables ni supprimables depuis l’interface.
          </p>
        </div>

        <select
          aria-label="Filtrer par nature d'action"
          value={filterType}
          onChange={(e) => setFilterType(e.target.value as AuditActionType | 'tous')}
          className="min-h-[40px] px-3 text-sm rounded-[var(--radius-md)] border border-[var(--color-border-strong)] bg-white"
        >
          <option value="tous">Toutes les actions ({logs.length})</option>
          {(Object.keys(ACTION_LABELS) as AuditActionType[]).map((key) => (
            <option key={key} value={key}>
              {ACTION_LABELS[key]}
            </option>
          ))}
        </select>
      </div>

      <div className="bg-white border border-[var(--color-border)] rounded-[var(--radius-lg)] overflow-x-auto">
        {filtered.length === 0 ? (
          <p className="p-10 text-center text-sm text-[var(--color-text-muted)]">
            Aucune entrée enregistrée pour ce filtre.
          </p>
        ) : (
          <table className="w-full text-sm min-w-[680px]">
            <thead>
              <tr className="border-b border-[var(--color-border)] bg-[var(--color-bg-page)] text-xs text-[var(--color-text-muted)]">
                <th className="py-3 px-4 text-left font-medium">Date &amp; heure</th>
                <th className="py-3 px-4 text-left font-medium">Auteur</th>
                <th className="py-3 px-4 text-left font-medium">Action</th>
                <th className="py-3 px-4 text-left font-medium">Élément concerné</th>
                <th className="py-3 px-4 text-left font-medium">Détail</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--color-border)]">
              {filtered.map((entry) => (
                <tr key={entry.id} className="align-top">
                  <td className="py-3 px-4 text-xs text-[var(--color-text-muted)] whitespace-nowrap tabular-nums">
                    {new Date(entry.timestamp).toLocaleString('fr-FR', {
                      day: '2-digit',
                      month: '2-digit',
                      year: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </td>
                  <td className="py-3 px-4 text-xs font-medium text-[var(--color-brand-950)] whitespace-nowrap">
                    {entry.authorName}
                  </td>
                  <td className="py-3 px-4 text-xs font-semibold text-[var(--color-accent-700)] whitespace-nowrap">
                    {ACTION_LABELS[entry.actionType]}
                  </td>
                  <td className="py-3 px-4 text-xs font-medium text-[var(--color-brand-900)]">
                    {entry.target}
                  </td>
                  <td className="py-3 px-4 text-xs text-[var(--color-text-secondary)] max-w-sm">
                    {entry.summary}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
