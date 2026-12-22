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

export function CentresPreview({ centres, formations }: CentresPreviewProps) {
  return (
    <section className="site-section bg-[var(--color-bg-page)] border-b border-[var(--color-border)]">
      <div className="site-container space-y-10">
        <SectionHeader
          kicker="Nos centres"
          title="Trois implantations accessibles pour vos études et votre conduite"
          description="Choisissez le centre le plus proche de votre lieu de résidence ou de travail à Cotonou, Porto-Novo ou Abomey-Calavi."
          action={
            <LinkButton to={APP_ROUTES.centres} variant="secondary" size="md">
              <span>Voir tous les centres</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </LinkButton>
          }
        />

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {centres.map((centre) => (
            <CentreCard key={centre.id} centre={centre} formations={formations} />
          ))}
        </div>
      </div>
    </section>
  );
}
