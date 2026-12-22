import { ArrowLeft, Lock, ShieldCheck } from 'lucide-react';
import { APP_ROUTES } from '../../../app/routes';
import { LinkButton } from '../../../components/ui/Button';

export function AdminLoginGate() {
  return (
    <main className="min-h-screen flex items-center justify-center bg-[var(--color-bg-page)] px-4 py-16">
      <section className="w-full max-w-lg bg-white border border-[var(--color-border)] rounded-[var(--radius-xl)] p-7 md:p-10 shadow-[var(--shadow-card)] space-y-6">
        <div className="space-y-3">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-[var(--radius-md)] bg-[var(--color-brand-50)] text-[var(--color-brand-900)]">
            <Lock className="w-5 h-5" aria-hidden="true" />
          </div>
          <p className="text-xs font-semibold tracking-wide text-[var(--color-accent-700)]">
            ESPACE PRIVÉ
          </p>
          <h1 className="font-display font-bold text-2xl md:text-[26px] text-[var(--color-brand-950)] tracking-tight">
            Administration de l’établissement
          </h1>
          <p className="text-sm leading-relaxed text-[var(--color-text-secondary)]">
            Cet espace est réservé à la direction et aux personnes expressément autorisées.
          </p>
        </div>

        <div className="rounded-[var(--radius-md)] bg-[var(--color-brand-50)] border border-[var(--color-border)] p-4 flex items-start gap-3 text-sm leading-relaxed text-[var(--color-brand-900)]">
          <ShieldCheck className="w-5 h-5 mt-0.5 shrink-0" aria-hidden="true" />
          <p>
            <strong>Accès temporairement fermé.</strong> La connexion sécurisée et la vérification des autorisations côté serveur doivent être activées avant d’ouvrir cet espace. Aucun accès automatique n’est accordé depuis le navigateur.
          </p>
        </div>

        <LinkButton to={APP_ROUTES.home} variant="secondary" size="md" className="w-full">
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Retour au site</span>
        </LinkButton>
      </section>
    </main>
  );
}
