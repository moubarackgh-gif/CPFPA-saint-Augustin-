import { useState, type FormEvent } from 'react';
import { ArrowLeft, KeyRound, ShieldCheck } from 'lucide-react';
import type { AdminMfaChallenge } from '../hooks/useAdminAuth';

interface AdminMfaGateProps {
  challenge: AdminMfaChallenge;
  loading: boolean;
  error: string | null;
  onVerify: (code: string) => Promise<void>;
  onCancel: () => void;
}

export function AdminMfaGate({ challenge, loading, error, onVerify, onCancel }: AdminMfaGateProps) {
  const [code, setCode] = useState('');

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    await onVerify(code);
  }

  return (
    <main className="min-h-screen flex items-center justify-center bg-[var(--color-bg-page)] px-4 py-12">
      <section className="w-full max-w-lg bg-white border border-[var(--color-border)] rounded-[var(--radius-xl)] p-7 md:p-10 shadow-[var(--shadow-card)] space-y-6">
        <div className="space-y-3">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-[var(--radius-md)] bg-[var(--color-brand-50)] text-[var(--color-brand-900)]">
            <ShieldCheck className="w-5 h-5" aria-hidden="true" />
          </div>
          <p className="text-xs font-semibold tracking-wide text-[var(--color-accent-700)]">SÉCURITÉ RENFORCÉE</p>
          <h1 className="font-display font-bold text-2xl text-[var(--color-brand-950)]">
            {challenge.mode === 'enroll' ? 'Activer la double authentification' : 'Confirmer ton identité'}
          </h1>
          <p className="text-sm leading-relaxed text-[var(--color-text-secondary)]">
            {challenge.mode === 'enroll'
              ? 'Scanne le QR code avec une application d’authentification (Aegis, Google Authenticator ou Microsoft Authenticator), puis saisis le code à 6 chiffres.'
              : 'Saisis le code à 6 chiffres affiché dans ton application d’authentification.'}
          </p>
        </div>

        {challenge.mode === 'enroll' && challenge.qrCode && (
          <div className="rounded-[var(--radius-md)] border border-[var(--color-border)] p-4 space-y-3 text-center">
            <img
              src={`data:image/svg+xml;utf8,${encodeURIComponent(challenge.qrCode)}`}
              alt="QR code de configuration de la double authentification"
              className="mx-auto w-48 h-48"
            />
            <p className="text-xs text-[var(--color-text-secondary)]">Si tu ne peux pas scanner le QR code, saisis cette clé manuellement :</p>
            <code className="block break-all rounded bg-slate-50 p-3 text-sm text-slate-900 select-all">{challenge.secret}</code>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <label className="block space-y-1.5">
            <span className="text-sm font-medium text-[var(--color-brand-950)]">Code à 6 chiffres</span>
            <input
              inputMode="numeric"
              autoComplete="one-time-code"
              pattern="[0-9]{6}"
              maxLength={6}
              required
              value={code}
              onChange={(event) => setCode(event.target.value.replace(/\D/g, '').slice(0, 6))}
              className="w-full rounded-[var(--radius-md)] border border-[var(--color-border-strong)] px-4 py-3 text-center text-xl tracking-[0.35em] text-slate-900 outline-none focus:ring-2 focus:ring-[var(--color-accent-500)]"
              placeholder="000000"
            />
          </label>
          {error && <p role="alert" className="rounded-[var(--radius-md)] border border-red-200 bg-red-50 px-3 py-2.5 text-sm text-red-800">{error}</p>}
          <button type="submit" disabled={loading || code.length !== 6} className="w-full inline-flex items-center justify-center gap-2 rounded-[var(--radius-md)] bg-[var(--color-brand-950)] px-4 py-3 text-sm font-semibold text-white disabled:opacity-60">
            <KeyRound className="w-4 h-4" aria-hidden="true" />
            {loading ? 'Vérification…' : challenge.mode === 'enroll' ? 'Activer et continuer' : 'Valider le code'}
          </button>
        </form>

        <button type="button" onClick={onCancel} className="w-full inline-flex items-center justify-center gap-2 px-3 py-2 text-sm text-[var(--color-text-secondary)] hover:text-[var(--color-brand-950)]">
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          Annuler et fermer la session
        </button>
      </section>
    </main>
  );
}
