import { ArrowRight } from 'lucide-react';
import { APP_ROUTES, buildRegistrationHref } from '../../../app/routes';
import autoEcoleImage from '../../../assets/images/formation_auto_ecole_1797911879525.jpg';
import type { Formation } from '../../../types/domain';
import { LinkButton } from '../../../components/ui/Button';
import { ImageWithFallback } from '../../../components/ui/ImageWithFallback';

interface AutoEcoleSpotlightProps {
  formations: Formation[];
}

export function AutoEcoleSpotlight({ formations }: AutoEcoleSpotlightProps) {
  const drivingFormation = formations.find((item) => item.category === 'Auto-école');
  if (!drivingFormation) return null;

  return (
    <section className="site-section bg-[var(--color-brand-50)] border-y border-[var(--color-border)]">
      <div className="site-container">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          <div className="lg:col-span-5">
            <div className="aspect-[16/10] rounded-[var(--radius-lg)] overflow-hidden bg-[var(--color-brand-100)] border border-[var(--color-border)] shadow-[var(--shadow-card)]">
              <ImageWithFallback
                src={autoEcoleImage}
                alt={drivingFormation.imageAlt || 'Formation à la conduite du CPFPA Saint-Augustin'}
                fallbackTitle="Auto-école CPFPA Saint-Augustin"
                className="w-full h-full object-cover object-center"
              />
            </div>
          </div>

          <div className="lg:col-span-7 rounded-[var(--radius-xl)] border border-[var(--color-border)] bg-white p-6 md:p-8 space-y-5 shadow-[var(--shadow-card)]">
            <div className="space-y-3">
              <p className="text-sm font-semibold text-[var(--color-accent-700)]">Formation à la conduite</p>
              <h2 className="font-display font-bold tracking-tight leading-tight text-[var(--text-h2)] text-[var(--color-brand-950)]">
                Préparez votre permis avec le CPFPA Saint-Augustin
              </h2>
              <p className="text-base leading-relaxed text-[var(--color-text-secondary)] max-w-[65ch]">
                Découvrez les catégories de permis et les formules proposées. La durée et les frais varient selon la catégorie choisie ; notre équipe vous renseigne sur les modalités adaptées à votre demande.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <LinkButton
                to={APP_ROUTES.formationDetail(drivingFormation.slug)}
                variant="secondary"
                size="md"
              >
                <span>Découvrir l’auto-école</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </LinkButton>
              <LinkButton
                to={buildRegistrationHref(drivingFormation.slug, undefined, drivingFormation.registrationUrl)}
                variant="accent"
                size="md"
              >
                Demander les modalités
              </LinkButton>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
