import { ArrowRight, MapPin } from 'lucide-react';
import { APP_ROUTES } from '../../../app/routes';
import type { Formation, TrainingCentre } from '../../../types/domain';
import { LinkButton } from '../../../components/ui/Button';
import { CentreArtwork } from '../../../components/ui/CentreArtwork';

interface CentreCardProps {
  centre: TrainingCentre;
  formations: Formation[];
}

export function CentreCard({ centre, formations }: CentreCardProps) {
  const centreFormations = formations.filter((item) => item.centreIds.includes(centre.id));
  const hasBeninBorder = ['bawe', 'parakou', 'savalou', 'banikoara'].includes(centre.slug);

  return (
    <article className="bg-white border border-[var(--color-border)] rounded-[var(--radius-lg)] overflow-hidden shadow-[var(--shadow-card)] flex flex-col h-full">
      <div
        className="aspect-[16/9]"
        style={hasBeninBorder ? {
          padding: '3px',
          background: 'linear-gradient(90deg, #008751 0 33.33%, #FCD116 33.33% 66.66%, #E8112D 66.66% 100%)',
        } : undefined}
      >
        <CentreArtwork centre={centre} className="w-full h-full" />
      </div>

      <div className="p-6 flex-1 flex flex-col justify-between gap-5">
        <div className="space-y-3">
          <div className="flex items-center gap-1.5 text-xs font-medium text-[var(--color-accent-700)]">
            <MapPin className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>{centre.city}{centre.district ? ` – ${centre.district}` : ''}</span>
            {centre.isMainCampus && (
              <>
                <span aria-hidden="true" className="text-[var(--color-border-strong)]">·</span>
                <span className="text-[var(--color-text-muted)]">Siège principal</span>
              </>
            )}
          </div>

          <h3 className="font-display font-bold text-xl text-[var(--color-brand-950)]">
            {centre.name}
          </h3>

          <p className="text-sm leading-relaxed text-[var(--color-text-secondary)]">
            {centre.shortDescription}
          </p>

          <div className="pt-3 border-t border-[var(--color-border)]">
            <p className="text-xs font-medium text-[var(--color-text-muted)] mb-1.5">
              Formations proposées ({centreFormations.length})
            </p>
            <p className="text-sm text-[var(--color-brand-900)] leading-snug">
              {centreFormations.map((f) => f.title).join(' · ')}
            </p>
          </div>
        </div>

        <LinkButton
          to={APP_ROUTES.centreDetail(centre.slug)}
          variant="secondary"
          size="sm"
          className="self-start"
        >
          <span>Découvrir le centre</span>
          <ArrowRight className="w-4 h-4" aria-hidden="true" />
        </LinkButton>
      </div>
    </article>
  );
}
