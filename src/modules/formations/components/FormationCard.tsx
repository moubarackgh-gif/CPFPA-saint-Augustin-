import { ArrowRight } from 'lucide-react';
import { APP_ROUTES, buildRegistrationHref } from '../../../app/routes';
import autoEcoleImage from '../../../assets/images/formation_auto_ecole_1797911879525.jpg';
import type { Formation, TrainingCentre } from '../../../types/domain';
import { LinkButton } from '../../../components/ui/Button';
import { ImageWithFallback } from '../../../components/ui/ImageWithFallback';

interface FormationCardProps {
  formation: Formation;
  centresById: Map<string, TrainingCentre>;
}

const availabilityTextColor: Record<Formation['availability'], string> = {
  Ouverte: 'text-[var(--color-success-text)]',
  'Bientôt disponible': 'text-[var(--color-warning-text)]',
  Complet: 'text-[var(--color-danger-text)]',
};

export function FormationCard({ formation, centresById }: FormationCardProps) {
  const centreNames = formation.centreIds
    .map((id) => centresById.get(id)?.city)
    .filter((city): city is string => Boolean(city));

  return (
    <article className="bg-white border border-[var(--color-border)] rounded-[var(--radius-lg)] overflow-hidden shadow-[var(--shadow-card)] flex flex-col h-full">
      <div className="aspect-[16/10] bg-[var(--color-brand-900)]">
        <ImageWithFallback
          src={formation.category === 'Auto-école' ? autoEcoleImage : formation.imageUrl}
          alt={formation.imageAlt}
          fallbackTitle={formation.title}
          className="w-full h-full object-cover object-center"
        />
      </div>

      <div className="p-6 flex-1 flex flex-col justify-between gap-5">
        <div className="space-y-3">
          <p className="text-xs font-medium text-[var(--color-text-muted)]">
            <span className="text-[var(--color-accent-700)] font-semibold">
              {formation.category}
            </span>
            <span aria-hidden="true" className="mx-2 text-[var(--color-border-strong)]">·</span>
            <span className={availabilityTextColor[formation.availability]}>
              {formation.availability}
            </span>
          </p>

          <h3 className="font-display font-bold text-xl text-[var(--color-brand-950)] leading-snug">
            {formation.title}
          </h3>

          <p className="text-sm leading-relaxed text-[var(--color-text-secondary)]">
            {formation.shortDescription}
          </p>

          <dl className="pt-3 border-t border-[var(--color-border)] space-y-1.5 text-sm">
            <div className="flex items-baseline justify-between gap-4">
              <dt className="text-xs text-[var(--color-text-muted)]">Durée</dt>
              <dd className="font-medium text-[var(--color-brand-950)] tabular-nums">
                {formation.duration}
              </dd>
            </div>
            <div className="flex items-baseline justify-between gap-4">
              <dt className="text-xs text-[var(--color-text-muted)]">Scolarité</dt>
              <dd className="font-medium text-[var(--color-brand-950)] tabular-nums text-right">
                {formation.tuitionLabel}
              </dd>
            </div>
            {formation.nextSessionDate && <div className="flex items-baseline justify-between gap-4">
              <dt className="text-xs text-[var(--color-text-muted)]">Prochaine rentrée</dt>
              <dd className="font-medium text-[var(--color-brand-950)] tabular-nums text-right">
                {formation.nextSessionDate}
              </dd>
            </div>}
            {centreNames.length > 0 && <div className="flex items-baseline justify-between gap-4">
              <dt className="text-xs text-[var(--color-text-muted)]">Centres</dt>
              <dd className="text-right text-xs font-medium text-[var(--color-text-secondary)]">
                {centreNames.join(', ')}
              </dd>
            </div>}
          </dl>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 pt-2">
          <LinkButton
            to={APP_ROUTES.formationDetail(formation.slug)}
            variant="secondary"
            size="sm"
          >
            <span>Voir la fiche</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </LinkButton>
          <LinkButton
            to={buildRegistrationHref(formation.slug, undefined, formation.registrationUrl)}
            variant="accent"
            size="sm"
          >
            {formation.category === 'Auto-école' ? 'Demander les modalités' : "S'inscrire"}
          </LinkButton>
        </div>
      </div>
    </article>
  );
}
