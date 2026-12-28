import { ArrowRight } from 'lucide-react';
import { APP_ROUTES } from '../../../app/routes';
import type { Formation, TrainingCentre } from '../../../types/domain';
import { LinkButton } from '../../../components/ui/Button';
import { SectionHeader } from '../../../components/ui/SectionHeader';
import { CentreCard } from '../../centres/components/CentreCard';

interface CentresPreviewProps {
  centres: TrainingCentre[];
  formations: Formation[];
}

function normalize(value: string): string {
  return value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
}

export function CentresPreview({ centres, formations }: CentresPreviewProps) {
  const featuredCentres = centres
    .filter((centre) => {
      const location = normalize(`${centre.city} ${centre.name} ${centre.district}`);
      return location.includes('parakou') || location.includes('bawe');
    })
    .sort((a, b) => {
      const priority = (centre: TrainingCentre) => {
        const location = normalize(`${centre.city} ${centre.name} ${centre.district}`);
        return location.includes('parakou') && centre.isMainCampus ? 0 : 1;
      };
      return priority(a) - priority(b);
    })
    .slice(0, 2);

  return (
    <section className="site-section bg-[var(--color-bg-page)] border-b border-[var(--color-border)]">
      <div className="site-container space-y-10">
        <SectionHeader
          kicker="Nos centres"
          title="Nos sites de formation"
          description="Retrouvez notre siège principal à Parakou et notre centre secondaire à Bawe."
          action={
            <LinkButton to={APP_ROUTES.centres} variant="secondary" size="md">
              <span>Voir tous les centres</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </LinkButton>
          }
        />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {featuredCentres.map((centre) => (
            <CentreCard key={centre.id} centre={centre} formations={formations} />
          ))}
        </div>
      </div>
    </section>
  );
}
