import { Database, Lock, RotateCcw, Shield } from 'lucide-react';
import { useState } from 'react';
import { getConfigurationStatus } from '../../../app/config';
import { getSupabaseConnectionDescriptor } from '../../integrations/supabaseClient.placeholder';
import { resetDemoStore } from '../../../repositories/demo/demoStore';
import type { AdminUser } from '../../../types/admin';
import { Button } from '../../../components/ui/Button';

interface AdminSettingsSectionProps {
  user: AdminUser;
}

export function AdminSettingsSection({ user }: AdminSettingsSectionProps) {
  const supabaseStatus = getSupabaseConnectionDescriptor();
  const runtimeStatus = getConfigurationStatus();
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  function handleConfirmReset() {
    resetDemoStore(user);
    setConfirmOpen(false);
    setFeedback('Toutes les données fictives de démonstration ont été réinitialisées.');
  }

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="font-display font-bold text-2xl md:text-3xl text-[var(--color-brand-950)] tracking-tight">
          Paramètres autorisés &amp; sécurité
        </h1>
        <p className="text-sm text-[var(--color-text-secondary)]">
          Périmètre strict de l’administration, diagnostic de configuration et réinitialisation de l’environnement de démonstration.
        </p>
      </div>

      {runtimeStatus.warnings.length > 0 && (
        <div className="rounded-[var(--radius-md)] bg-[var(--color-warning-bg)] border border-amber-200 px-4 py-3 text-xs text-[var(--color-warning-text)] space-y-1">
          {runtimeStatus.warnings.map((warning) => (
            <p key={warning}>{warning}</p>
          ))}
        </div>
      )}

      {feedback && (
        <div className="rounded-[var(--radius-md)] bg-[var(--color-brand-50)] border border-[var(--color-border)] px-4 py-3 text-sm text-[var(--color-brand-900)]">
          {feedback}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <article className="bg-white border border-[var(--color-border)] rounded-[var(--radius-lg)] p-6 space-y-4">
          <div className="flex items-center gap-2.5">
            <Lock className="w-5 h-5 text-[var(--color-brand-800)]" aria-hidden="true" />
            <h2 className="font-display font-semibold text-base text-[var(--color-brand-950)]">
              Actions volontairement verrouillées
            </h2>
          </div>
          <ul className="space-y-2 text-sm text-[var(--color-text-secondary)] list-disc pl-5">
            <li>Modification du code source, des composants ou de l’architecture</li>
            <li>Ajout de JavaScript ou de HTML arbitraire</li>
            <li>Modification des styles globaux ou de l’animation du carrousel</li>
            <li>Consultation des clés privées ou de la clé <code className="text-xs">service_role</code></li>
            <li>Modification de ses propres autorisations ou suppression globale de production</li>
          </ul>
        </article>

        <article className="bg-white border border-[var(--color-border)] rounded-[var(--radius-lg)] p-6 space-y-4">
          <div className="flex items-center gap-2.5">
            <Database className="w-5 h-5 text-[var(--color-brand-800)]" aria-hidden="true" />
            <h2 className="font-display font-semibold text-base text-[var(--color-brand-950)]">
              Préparation Supabase PostgreSQL &amp; Auth
            </h2>
          </div>
          <p className="text-sm text-[var(--color-text-secondary)] leading-relaxed">
            Les scripts de migration (<code className="text-xs">001_initial_schema.sql</code>), les règles d’accès côté base (<code className="text-xs">002_rls_policies.sql</code>) et le jeu d’initialisation (<code className="text-xs">seed.sql</code>) sont prêts dans le dossier <code className="text-xs">supabase/</code>.
          </p>
          <p className="text-xs text-[var(--color-text-muted)]">
            Environnement actif : <strong>{runtimeStatus.mode}</strong> · Statut Supabase :{' '}
            {supabaseStatus.isConfigured
              ? 'Variables publiques configurées'
              : 'Non connecté (mode démonstration local actif)'}
          </p>
        </article>
      </div>

      {/* Réinitialisation des données de démonstration */}
      <article className="bg-white border border-[var(--color-border)] rounded-[var(--radius-lg)] p-6 space-y-4">
        <div className="flex items-center gap-2.5">
          <Shield className="w-5 h-5 text-[var(--color-accent-700)]" aria-hidden="true" />
          <h2 className="font-display font-semibold text-base text-[var(--color-brand-950)]">
            Réinitialisation des données de démonstration
          </h2>
        </div>
        <p className="text-sm text-[var(--color-text-secondary)] max-w-2xl">
          Restaure les formations, le carrousel, les annonces, les coordonnées, l’historique et les statistiques fictives à leur état initial. Cette action est réservée exclusivement au mode démonstration local.
        </p>
        <Button variant="secondary" size="sm" onClick={() => setConfirmOpen(true)}>
          <RotateCcw className="w-4 h-4" aria-hidden="true" />
          <span>Réinitialiser les données de démonstration</span>
        </Button>
      </article>

      {/* Modale de confirmation */}
      {confirmOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/65 p-4"
          role="dialog"
          aria-modal="true"
          onClick={() => setConfirmOpen(false)}
        >
          <div
            className="bg-white rounded-[var(--radius-xl)] max-w-md w-full p-6 space-y-4 shadow-[var(--shadow-elevated)]"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="font-display font-bold text-lg text-[var(--color-brand-950)]">
              Confirmer la réinitialisation ?
            </h3>
            <p className="text-sm text-[var(--color-text-secondary)] leading-relaxed">
              Toutes vos modifications locales de démonstration (brouillons, annonces créées, réglages du carrousel et coordonnées modifiées) seront remplacées par les valeurs fictives initiales.
            </p>
            <div className="flex items-center justify-end gap-2.5 pt-2">
              <Button variant="secondary" size="sm" onClick={() => setConfirmOpen(false)}>
                Annuler
              </Button>
              <Button variant="accent" size="sm" onClick={handleConfirmReset}>
                Oui, réinitialiser
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
