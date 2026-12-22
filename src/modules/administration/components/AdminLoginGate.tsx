import { ArrowLeft, Info, Lock, ShieldCheck } from 'lucide-react';
import { APP_ROUTES } from '../../../app/routes';
import { DEMO_ADMIN_USER } from '../../../data/demo/adminSeed';
import { logAdminEvent } from '../../../repositories/demo/demoStore';
import type { AdminUser } from '../../../types/admin';
import { Button, LinkButton } from '../../../components/ui/Button';

interface AdminLoginGateProps {
  onLogin: (user: AdminUser) => void;
}

export function AdminLoginGate({ onLogin }: AdminLoginGateProps) {
  function handleDemoLogin() {
    const user: AdminUser = {
      ...DEMO_ADMIN_USER,
      lastLoginAt: new Date().toISOString(),
    };
    logAdminEvent(
      user,
      'Espace administration',
      'connexion',
      'Ouverture de session en mode démonstration (aucune authentification réelle utilisée).',
    );
    onLogin(user);
  }

  return (
    <div className="min-h-[82vh] flex items-center justify-center bg-[var(--color-bg-page)] px-4 py-16">
      <div className="w-full max-w-lg bg-white border border-[var(--color-border)] rounded-[var(--radius-xl)] p-7 md:p-10 shadow-[var(--shadow-card)] space-y-6">
        <div className="space-y-2">
          <div className="inline-flex items-center justify-center w-11 h-11 rounded-[var(--radius-md)] bg-[var(--color-brand-50)] text-[var(--color-brand-900)] mb-2">
            <Lock className="w-5 h-5" aria-hidden="true" />
          </div>
          <p className="text-xs font-semibold text-[var(--color-accent-700)]">
            Institut Horizon Formation · Espace privé
          </p>
          <h1 className="font-display font-bold text-2xl md:text-[26px] text-[var(--color-brand-950)] tracking-tight">
            Administration de l’établissement
          </h1>
          <p className="text-sm leading-relaxed text-[var(--color-text-secondary)]">
            Tableau de bord réservé au directeur général et aux personnes autorisées pour suivre les visites et gérer les informations publiées.
          </p>
        </div>

        <div className="rounded-[var(--radius-md)] bg-[var(--color-accent-50)] border border-[var(--color-accent-100)] p-4 flex items-start gap-3 text-xs leading-relaxed text-[var(--color-accent-700)]">
          <Info className="w-4 h-4 mt-0.5 shrink-0" aria-hidden="true" />
          <span>
            <strong>Mode démonstration local :</strong> cet accès permet de tester immédiatement l’administration dans AI Studio. Il ne sert jamais d’authentification en production : en ligne, la connexion reposera sur <strong>Supabase Auth</strong> et des règles d’accès côté serveur.
          </span>
        </div>

        <div className="space-y-3">
          <Button
            variant="primary"
            size="lg"
            className="w-full"
            onClick={handleDemoLogin}
          >
            <ShieldCheck className="w-4 h-4" aria-hidden="true" />
            <span>Accéder en mode démonstration (Directeur)</span>
          </Button>

          <LinkButton to={APP_ROUTES.home} variant="secondary" size="md" className="w-full">
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Retour au site vitrine</span>
          </LinkButton>
        </div>

        <div className="pt-4 border-t border-[var(--color-border)] space-y-2 text-xs text-[var(--color-text-muted)]">
          <p className="font-medium text-[var(--color-brand-950)]">
            Connexion de production (Supabase Auth)
          </p>
          <p>
            Les champs e-mail / mot de passe seront activés dès le renseignement des variables publiques <code className="text-[var(--color-brand-900)]">VITE_SUPABASE_URL</code> et <code className="text-[var(--color-brand-900)]">VITE_SUPABASE_ANON_KEY</code>.
          </p>
        </div>
      </div>
    </div>
  );
}
