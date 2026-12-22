import { Database, Lock, ShieldCheck } from 'lucide-react';
import { getConfigurationStatus } from '../../../app/config';
import type { AdminUser } from '../../../types/admin';

interface Props { user: AdminUser; }
export function AdminSettingsSection({ user }: Props) {
  const runtime = getConfigurationStatus();
  return (
    <div className="space-y-6">
      <div className="space-y-1"><h1 className="font-display font-bold text-2xl md:text-3xl text-[var(--color-brand-950)]">Paramètres autorisés &amp; sécurité</h1><p className="text-sm text-[var(--color-text-secondary)]">État de la connexion, permissions et limites de l’espace privé.</p></div>
      <section className="bg-white border border-[var(--color-border)] rounded-[var(--radius-lg)] p-6 space-y-3">
        <div className="flex items-center gap-2"><ShieldCheck className="w-5 h-5 text-[var(--color-brand-800)]"/><h2 className="font-display font-semibold text-base">Compte connecté</h2></div>
        <p className="text-sm"><strong>{user.fullName}</strong> · {user.email}</p>
        <p className="text-sm text-[var(--color-text-secondary)]">Rôle : {user.roleLabel}. L’accès est vérifié dans la table privée des profils administrateurs après authentification Supabase e-mail/mot de passe.</p>
      </section>
      <section className="bg-white border border-[var(--color-border)] rounded-[var(--radius-lg)] p-6 space-y-3">
        <div className="flex items-center gap-2"><Database className="w-5 h-5 text-[var(--color-brand-800)]"/><h2 className="font-display font-semibold text-base">Connexion aux données</h2></div>
        <p className="text-sm text-[var(--color-text-secondary)]">Supabase : {runtime.supabaseReady ? 'configuré' : 'non configuré'} · Source publique actuelle : {runtime.usingDemoData ? 'démonstration' : 'Supabase'}.</p>
        <p className="text-xs text-[var(--color-text-muted)]">Les formulaires administratifs connectés écrivent dans les tables Supabase avec la session du compte. Le site public reste en démonstration tant que les contenus officiels n’ont pas été validés et publiés.</p>
        {runtime.warnings.map((warning) => <p key={warning} className="text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded p-3">{warning}</p>)}
      </section>
      <section className="bg-white border border-[var(--color-border)] rounded-[var(--radius-lg)] p-6 space-y-3">
        <div className="flex items-center gap-2"><Lock className="w-5 h-5 text-[var(--color-brand-800)]"/><h2 className="font-display font-semibold text-base">Périmètre de sécurité</h2></div>
        <ul className="space-y-2 text-sm text-[var(--color-text-secondary)] list-disc pl-5">
          <li>Pas de création publique de comptes administrateurs : les comptes sont créés directement dans Supabase Auth.</li>
          <li>Le rôle et le statut actif sont contrôlés côté base de données par les politiques RLS.</li>
          <li>La double authentification n’est pas exigée actuellement, conformément au choix de la direction.</li>
          <li>Aucune clé secrète ou service_role n’est présente dans le navigateur.</li>
          <li>Les actions sensibles et publications sont consignées dans le journal d’audit.</li>
          <li>Le code source, l’architecture et les paramètres privés d’infrastructure ne sont pas modifiables depuis ce panel.</li>
        </ul>
      </section>
    </div>
  );
}
