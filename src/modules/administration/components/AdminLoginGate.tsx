import { useState, type FormEvent } from 'react';
import { ArrowLeft, Lock, ShieldCheck } from 'lucide-react';
import { APP_ROUTES } from '../../../app/routes';
import { LinkButton } from '../../../components/ui/Button';

interface AdminLoginGateProps {
  onSubmit: (email: string, password: string) => Promise<void>;
  loading: boolean;
  error: string | null;
}

export function AdminLoginGate({ onSubmit, loading, error }: AdminLoginGateProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    await onSubmit(email, password);
  }

  return (
    <main className="min-h-screen flex items-center justify-center bg-[var(--color-bg-page)] px-4 py-16">
      <section className="w-full max-w-lg bg-white border border-[var(--color-border)] rounded-[var(--radius-xl)] p-7 md:p-10 shadow-[var(--shadow-card)] space-y-6">
        <div className="space-y-3">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-[var(--radius-md)] bg-[var(--color-brand-50)] text-[var(--color-brand-900)]">
            <Lock className="w-5 h-5" aria-hidden="true" />
          </div>
          <p className="text-xs font-semibold tracking-wide text-[var(--color-accent-700)]">ESPACE PRIVÉ</p>
          <h1 className="font-display font-bold text-2xl md:text-[26px] text-[var(--color-brand-950)] tracking-tight">
            Administration de l’établissement
          </h1>
          <p className="text-sm leading-relaxed text-[var(--color-text-secondary)]">
            Connecte-toi avec le compte e-mail autorisé par la direction.
          </p>
        </div>

        <div className="rounded-[var(--radius-md)] bg-[var(--color-brand-50)] border border-[var(--color-border)] p-4 flex items-start gap-3 text-sm leading-relaxed text-[var(--color-brand-900)]">
          <ShieldCheck className="w-5 h-5 mt-0.5 shrink-0" aria-hidden="true" />
          <p>
            <strong>Accès protégé.</strong> Le serveur vérifie le compte, son rôle et son statut avant d’ouvrir le panel.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <label className="block space-y-1.5">
            <span className="text-sm font-medium text-[var(--color-brand-950)]">Adresse e-mail</span>
            <input
              type="email"
              autoComplete="username"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className="w-full rounded-[var(--radius-md)] border border-[var(--color-border-strong)] px-4 py-3 text-sm text-slate-900 outline-none focus:ring-2 focus:ring-[var(--color-accent-500)]"
              placeholder="nom@etablissement.com"
            />
          </label>

          <label className="block space-y-1.5">
            <span className="text-sm font-medium text-[var(--color-brand-950)]">Mot de passe</span>
            <input
              type="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className="w-full rounded-[var(--radius-md)] border border-[var(--color-border-strong)] px-4 py-3 text-sm text-slate-900 outline-none focus:ring-2 focus:ring-[var(--color-accent-500)]"
              placeholder="Ton mot de passe"
            />
          </label>

          {error && (
            <p role="alert" className="rounded-[var(--radius-md)] border border-red-200 bg-red-50 px-3 py-2.5 text-sm text-red-800">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full inline-flex items-center justify-center gap-2 rounded-[var(--radius-md)] bg-[var(--color-brand-950)] px-4 py-3 text-sm font-semibold text-white hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <Lock className="w-4 h-4" aria-hidden="true" />
            {loading ? 'Vérification en cours…' : 'Se connecter'}
          </button>
        </form>

        <LinkButton to={APP_ROUTES.home} variant="secondary" size="md" className="w-full">
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Retour au site</span>
        </LinkButton>
      </section>
    </main>
  );
}
