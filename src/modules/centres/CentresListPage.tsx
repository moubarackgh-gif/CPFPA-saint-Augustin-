import { useEffect, useState } from 'react';
import { APP_ROUTES } from '../../app/routes';
import { useDocumentMeta } from '../../hooks/useDocumentMeta';
import { centreService } from '../../services/centreService';
import { formationService } from '../../services/formationService';
import type { Formation, TrainingCentre } from '../../types/domain';
import { Breadcrumb } from '../../components/ui/Breadcrumb';
import { DemoNoticeBanner } from '../../components/ui/DemoNoticeBanner';
import { CentreCard } from './components/CentreCard';

export function CentresListPage() {
  useDocumentMeta({
    title: 'Nos centres — Institut Horizon Formation',
    description:
      'Retrouvez les coordonnées, équipements et formations proposées à Cotonou, Porto-Novo et Abomey-Calavi.',
  });

  const [centres, setCentres] = useState<TrainingCentre[]>([]);
  const [formations, setFormations] = useState<Formation[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([centreService.list(), formationService.list()])
      .then(([centresData, formationsData]) => {
        setCentres(centresData);
        setFormations(formationsData);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  return (
    <>
      <section className="bg-[var(--color-brand-900)] text-white py-12 md:py-16">
        <div className="site-container">
          <Breadcrumb
            inverse
            entries={[
              { label: 'Accueil', to: APP_ROUTES.home },
              { label: 'Nos centres' },
            ]}
          />
          <h1 className="font-display font-bold text-3xl md:text-4xl tracking-tight leading-tight">
            Nos centres de formation
          </h1>
          <p className="mt-3 text-base text-[var(--color-text-inverse-muted)] max-w-[65ch]">
            L'Institut Horizon Formation accueille ses apprenants à Cotonou, Porto-Novo et Abomey-Calavi. Consultez les équipements et les formations disponibles dans chaque ville.
          </p>
        </div>
      </section>

      <section className="site-section">
        <div className="site-container space-y-8">
          <DemoNoticeBanner />

          {loading ? (
            <div className="py-16 text-center text-sm text-[var(--color-text-muted)]">
              Chargement des centres…
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {centres.map((centre) => (
                <CentreCard key={centre.id} centre={centre} formations={formations} />
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
