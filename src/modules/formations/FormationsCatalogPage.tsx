import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { APP_ROUTES } from '../../app/routes';
import { useDocumentMeta } from '../../hooks/useDocumentMeta';
import { subscribeDemoStore } from '../../repositories/demo/demoStore';
import { trackEvent } from '../analytics/analyticsService';
import { centreService } from '../../services/centreService';
import { FORMATION_CATEGORIES, formationService } from '../../services/formationService';
import type {
  AvailabilityStatus,
  Formation,
  FormationCategory,
  TrainingCentre,
} from '../../types/domain';
import { Breadcrumb } from '../../components/ui/Breadcrumb';
import { Button } from '../../components/ui/Button';
import { DemoNoticeBanner } from '../../components/ui/DemoNoticeBanner';
import { FormationCard } from './components/FormationCard';
import { FormationFilters } from './components/FormationFilters';

function resolveInitialCategory(param: string | null): FormationCategory | 'Toutes' {
  if (!param) return 'Toutes';
  const match = FORMATION_CATEGORIES.find((cat) => cat === param);
  return match ?? 'Toutes';
}

export function FormationsCatalogPage() {
  useDocumentMeta({
    title: 'Catalogue des formations — CPFPA Saint-Augustin',
    description:
      'Découvrez les formations professionnelles du CPFPA Saint-Augustin dans les domaines de la santé, du secrétariat, de la mode, de la cuisine et de l’hôtellerie.',
  });

  const [searchParams, setSearchParams] = useSearchParams();
  const [search, setSearch] = useState(searchParams.get('q') ?? '');
  const [category, setCategory] = useState<FormationCategory | 'Toutes'>(
    resolveInitialCategory(searchParams.get('categorie')),
  );
  const [centreId, setCentreId] = useState(searchParams.get('centre') ?? 'tous');
  const [availability, setAvailability] = useState<AvailabilityStatus | 'Toutes'>('Toutes');
  const [storeVersion, setStoreVersion] = useState(0);

  const [formations, setFormations] = useState<Formation[]>([]);
  const [centres, setCentres] = useState<TrainingCentre[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    centreService.list().then(setCentres).catch(() => setCentres([]));
    return subscribeDemoStore(() => setStoreVersion((v) => v + 1));
  }, []);

  useEffect(() => {
    const paramCat = resolveInitialCategory(searchParams.get('categorie'));
    setCategory(paramCat);
  }, [searchParams]);

  useEffect(() => {
    let active = true;
    setLoading(true);

    formationService
      .list({ search, category, centreId, availability })
      .then((results) => {
        if (!active) return;
        setFormations(results);
        setLoading(false);
        trackEvent('catalog_filter_change', {
          category,
          centreId,
          availability,
          count: results.length,
        });
      })
      .catch(() => {
        if (!active) return;
        setFormations([]);
        setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [search, category, centreId, availability, storeVersion]);

  const centresById = useMemo(() => {
    const map = new Map<string, TrainingCentre>();
    centres.forEach((centre) => map.set(centre.id, centre));
    return map;
  }, [centres]);

  function handleCategoryChange(nextCategory: FormationCategory | 'Toutes') {
    setCategory(nextCategory);
    const nextParams = new URLSearchParams(searchParams);
    if (nextCategory === 'Toutes') nextParams.delete('categorie');
    else nextParams.set('categorie', nextCategory);
    setSearchParams(nextParams, { replace: true });
  }

  function handleReset() {
    setSearch('');
    setCategory('Toutes');
    setCentreId('tous');
    setAvailability('Toutes');
    setSearchParams({}, { replace: true });
  }

  return (
    <>
      <section className="bg-[var(--color-brand-900)] text-white py-12 md:py-16">
        <div className="site-container">
          <Breadcrumb
            inverse
            entries={[
              { label: 'Accueil', to: APP_ROUTES.home },
              { label: 'Formations' },
            ]}
          />
          <h1 className="font-display font-bold text-3xl md:text-4xl tracking-tight leading-tight">
            Catalogue des formations
          </h1>
          <p className="mt-3 text-base text-[var(--color-text-inverse-muted)] max-w-[65ch]">
            Filtrez nos parcours par catégorie, centre ou disponibilité. Les données sont chargées dynamiquement depuis la couche de services prête pour Supabase.
          </p>
        </div>
      </section>

      <section className="site-section">
        <div className="site-container space-y-8">
          <DemoNoticeBanner />

          <FormationFilters
            search={search}
            category={category}
            centreId={centreId}
            availability={availability}
            centres={centres}
            resultCount={formations.length}
            onSearchChange={setSearch}
            onCategoryChange={handleCategoryChange}
            onCentreChange={setCentreId}
            onAvailabilityChange={setAvailability}
            onReset={handleReset}
          />

          {loading ? (
            <div className="py-16 text-center text-sm text-[var(--color-text-muted)]">
              Chargement des formations…
            </div>
          ) : formations.length === 0 ? (
            <div className="bg-white border border-[var(--color-border)] rounded-[var(--radius-lg)] p-10 text-center space-y-4">
              <h2 className="font-display font-semibold text-xl text-[var(--color-brand-950)]">
                Aucune formation ne correspond à vos critères
              </h2>
              <p className="text-sm text-[var(--color-text-secondary)] max-w-md mx-auto">
                Essayez d’élargir la recherche ou de sélectionner tous les centres et catégories.
              </p>
              <Button variant="secondary" size="sm" onClick={handleReset}>
                Réinitialiser les filtres
              </Button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {formations.map((formation) => (
                <FormationCard
                  key={formation.id}
                  formation={formation}
                  centresById={centresById}
                />
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
