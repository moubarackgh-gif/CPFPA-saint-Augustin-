import { ArrowLeft, ExternalLink, Info, ShieldCheck } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { APP_ROUTES } from '../../app/routes';
import { useDocumentMeta } from '../../hooks/useDocumentMeta';
import { centreService } from '../../services/centreService';
import { formationService } from '../../services/formationService';
import type { Formation, TrainingCentre } from '../../types/domain';
import { Breadcrumb } from '../../components/ui/Breadcrumb';
import { Button, LinkButton } from '../../components/ui/Button';
import {
  registerClickAndResolve,
  resolveManagedRegistration,
} from './registrationRedirectService';

export function RegistrationDemoPage() {
  useDocumentMeta({
    title: 'Redirection inscription — Institut Horizon Formation',
    description: "Page de transition vers la plateforme d'inscription externe.",
    noIndex: true,
  });

  const [searchParams] = useSearchParams();
  const formationSlug = searchParams.get('formation') ?? undefined;
  const centreId = searchParams.get('centre') ?? undefined;

  const [formation, setFormation] = useState<Formation | null>(null);
  const [centre, setCentre] = useState<TrainingCentre | null>(null);
  const [simulated, setSimulated] = useState(false);
  const [clickRecorded, setClickRecorded] = useState(false);
  const trackedRef = useRef<string | null>(null);

  const resolution = resolveManagedRegistration(formationSlug, centreId);

  useEffect(() => {
    const key = `${formationSlug ?? 'none'}:${centreId ?? 'none'}`;
    if (trackedRef.current !== key) {
      trackedRef.current = key;
      registerClickAndResolve(
        formationSlug,
        centreId,
        formationSlug ? `/formations/${formationSlug}` : '/',
      );
      setClickRecorded(true);
    }

    if (formationSlug) {
      formationService.getBySlug(formationSlug).then(setFormation).catch(() => {});
    }
    if (centreId) {
      centreService
        .listByIds([centreId])
        .then((list) => setCentre(list[0] ?? null))
        .catch(() => {});
    }
  }, [centreId, formationSlug]);

  return (
    <>
      <section className="bg-[var(--color-brand-900)] text-white py-12 md:py-16">
        <div className="site-container">
          <Breadcrumb
            inverse
            entries={[
              { label: 'Accueil', to: APP_ROUTES.home },
              { label: "Inscription (démonstration)" },
            ]}
          />
          <h1 className="font-display font-bold text-3xl md:text-4xl tracking-tight leading-tight">
            Redirection vers la plateforme d'inscription
          </h1>
          <p className="mt-3 text-base text-[var(--color-text-inverse-muted)] max-w-[65ch]">
            Le service centralisé a résolu le lien cible et comptabilisé un clic d’intention (non bloquant).
          </p>
        </div>
      </section>

      <section className="site-section">
        <div className="site-container">
          <div className="max-w-2xl mx-auto bg-white border border-[var(--color-border)] rounded-[var(--radius-xl)] p-6 md:p-10 shadow-[var(--shadow-card)] space-y-6">
            <div className="flex items-start gap-4">
              <div className="w-11 h-11 rounded-[var(--radius-md)] bg-[var(--color-brand-50)] text-[var(--color-brand-900)] flex items-center justify-center shrink-0">
                <ShieldCheck className="w-6 h-6" aria-hidden="true" />
              </div>
              <div className="space-y-1.5">
                <h2 className="font-display font-bold text-xl text-[var(--color-brand-950)]">
                  Plateforme externe non ouverte en mode démonstration
                </h2>
                <p className="text-sm leading-relaxed text-[var(--color-text-secondary)]">
                  En production, ce bouton ouvre la plateforme d'inscription existante après validation de l’URL. Un clic sur « S’inscrire » est comptabilisé comme intention et ne constitue jamais une inscription confirmée.
                </p>
              </div>
            </div>

            {clickRecorded && (
              <div className="rounded-[var(--radius-md)] bg-[var(--color-brand-50)] border border-[var(--color-border)] px-4 py-3 text-xs text-[var(--color-text-secondary)] flex items-start gap-2.5">
                <Info className="w-4 h-4 mt-0.5 shrink-0 text-[var(--color-brand-700)]" aria-hidden="true" />
                <span>
                  Un clic d'intention a été enregistré dans les statistiques de démonstration (consultable dans l'espace administration).
                </span>
              </div>
            )}

            <dl className="divide-y divide-[var(--color-border)] border-y border-[var(--color-border)] text-sm">
              <div className="py-3.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1">
                <dt className="text-[var(--color-text-muted)]">Formation présélectionnée</dt>
                <dd className="font-semibold text-[var(--color-brand-950)]">
                  {formation ? `${formation.title} (${formation.duration})` : 'À choisir sur la plateforme'}
                </dd>
              </div>
              <div className="py-3.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1">
                <dt className="text-[var(--color-text-muted)]">Centre présélectionné</dt>
                <dd className="font-semibold text-[var(--color-brand-950)]">
                  {centre ? centre.name : 'À choisir sur la plateforme'}
                </dd>
              </div>
              <div className="py-3.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1">
                <dt className="text-[var(--color-text-muted)]">Type de lien résolu</dt>
                <dd className="font-medium text-[var(--color-brand-900)]">
                  {resolution.usedSpecificLink
                    ? 'Lien spécifique à la formation'
                    : 'Lien général de l’établissement (repli)'}
                </dd>
              </div>
              <div className="py-3.5 space-y-1">
                <dt className="text-[var(--color-text-muted)]">
                  URL cible validée (protocole HTTP/HTTPS vérifié)
                </dt>
                <dd className="text-xs break-all bg-[var(--color-bg-subtle)] px-3 py-2 rounded-[var(--radius-sm)] text-[var(--color-brand-900)]">
                  {resolution.urlValid
                    ? resolution.targetUrl
                    : 'Aucune URL valide configurée — veuillez vérifier les paramètres dans l’administration.'}
                </dd>
              </div>
            </dl>

            {simulated && (
              <div className="rounded-[var(--radius-md)] bg-[var(--color-accent-50)] border border-[var(--color-accent-100)] px-4 py-3 text-sm text-[var(--color-accent-700)]">
                Simulation effectuée : aucune redirection externe n'a été déclenchée dans cet aperçu autonome.
              </div>
            )}

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Button
                variant="accent"
                size="md"
                disabled={!resolution.urlValid}
                onClick={() => setSimulated(true)}
              >
                <span>Simuler l'ouverture externe</span>
                <ExternalLink className="w-4 h-4" aria-hidden="true" />
              </Button>
              <LinkButton to={APP_ROUTES.formations} variant="secondary" size="md">
                <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                <span>Retour aux formations</span>
              </LinkButton>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
