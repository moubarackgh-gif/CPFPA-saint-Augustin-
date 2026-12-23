import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { APP_ROUTES } from '../../app/routes';
import { appConfig } from '../../app/config';
import { useDocumentMeta } from '../../hooks/useDocumentMeta';
import { subscribeDemoStore } from '../../repositories/demo/demoStore';
import { centreService } from '../../services/centreService';
import { contentService } from '../../services/contentService';
import { formationService } from '../../services/formationService';
import type {
  AdvantageItem,
  Announcement,
  FaqItem,
  Formation,
  InstitutionInfo,
  Testimonial,
  TrainingCentre,
} from '../../types/domain';
import { AnnouncementsSection } from './components/AnnouncementsSection';
import { AutoEcoleSpotlight } from './components/AutoEcoleSpotlight';
import { CentresPreview } from './components/CentresPreview';
import { FaqSection } from './components/FaqSection';
import { FeaturedCarousel } from './components/FeaturedCarousel';
import { FinalCta } from './components/FinalCta';
import { HeroBanner } from './components/HeroBanner';
import { InstitutionPreview } from './components/InstitutionPreview';
import { TestimonialsSection } from './components/TestimonialsSection';
import { WhyChooseUs } from './components/WhyChooseUs';

interface HomeDataState {
  institution: InstitutionInfo;
  advantages: AdvantageItem[];
  formations: Formation[];
  featured: Formation[];
  centres: TrainingCentre[];
  announcements: Announcement[];
  testimonials: Testimonial[];
  faq: FaqItem[];
}

export function HomePage() {
  useDocumentMeta({
    title: 'CPFPA SAINT AUGUSTIN — Formations et auto-école',
    description:
      "Développez vos compétences, construisez votre avenir. Auto-école, délégué médical, préformation, soutien scolaire et gestion à Cotonou, Porto-Novo et Abomey-Calavi.",
  });

  const [data, setData] = useState<HomeDataState | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    async function load() {
      try {
        const [
          institution,
          advantages,
          formations,
          featured,
          centres,
          announcements,
          testimonials,
          faq,
        ] = await Promise.all([
          contentService.getInstitution(),
          contentService.getAdvantages(),
          formationService.list(),
          formationService.listFeatured(),
          centreService.list(),
          contentService.getAnnouncements(),
          contentService.getTestimonials(),
          contentService.getFaq(),
        ]);

        if (!active) return;
        setData({
          institution,
          advantages,
          formations,
          featured,
          centres,
          announcements,
          testimonials,
          faq,
        });
      } catch (err) {
        if (!active) return;
        setError(err instanceof Error ? err.message : 'Erreur de chargement des données.');
      }
    }

    load();
    const unsubscribe = subscribeDemoStore(() => {
      load();
    });
    return () => {
      active = false;
      unsubscribe();
    };
  }, []);

  if (error) {
    return (
      <div className="site-container py-20 text-center space-y-3">
        <h1 className="font-display font-bold text-2xl text-[var(--color-brand-950)]">
          Impossible de charger la page d'accueil
        </h1>
        <p className="text-sm text-[var(--color-text-secondary)]">{error}</p>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="site-container py-24 text-center text-sm text-[var(--color-text-muted)]">
        Chargement de l'CPFPA SAINT AUGUSTIN…
      </div>
    );
  }

  return (
    <>
      <HeroBanner institution={data.institution} />
      <section className="bg-white border-b border-[var(--color-border)] py-9 md:py-12" aria-labelledby="institution-intro-title">
        <div className="site-container max-w-5xl">
          <div className="max-w-3xl space-y-4">
            <p className="text-sm font-semibold uppercase tracking-wide text-[var(--color-accent-700)]">
              CPFPA SAINT AUGUSTIN
            </p>
            <h2 id="institution-intro-title" className="font-display font-bold text-[var(--text-h2)] text-[var(--color-brand-950)]">
              Se former aujourd’hui, réussir demain.
            </h2>
            <p className="text-base leading-relaxed text-[var(--color-text-secondary)]">
              Un établissement dédié à la formation, au développement des compétences et à la préparation de votre avenir professionnel.
            </p>
            <p className="text-sm md:text-base leading-relaxed text-[var(--color-text-secondary)]">
              Nous accompagnons les apprenants à travers des parcours de formation adaptés à leurs ambitions, avec une attention particulière portée à l’acquisition de compétences pratiques et professionnelles.
            </p>
            <Link to={APP_ROUTES.institution} className="inline-flex items-center gap-2 font-semibold text-[var(--color-brand-700)] hover:text-[var(--color-accent-700)] transition-colors">
              Découvrir notre établissement <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>
      <section className="bg-white border-b border-[var(--color-border)] py-8 md:py-12" aria-labelledby="find-training-title">
        <div className="site-container space-y-5">
          <div>
            <p className="text-sm font-semibold text-[var(--color-accent-700)]">Votre projet</p>
            <h2 id="find-training-title" className="font-display font-bold text-[var(--text-h2)] text-[var(--color-brand-950)]">Trouvez votre formation</h2>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4">
            {[
              { label: 'Auto-école', category: 'Auto-école', description: 'Conduite et autonomie' },
              { label: 'Délégué médical', category: 'Formation professionnelle', description: 'Parcours professionnel', search: 'Délégué médical' },
              { label: 'Parascolaire', category: 'Parascolaire', description: 'Soutien et méthode' },
              { label: 'Pré-formation', category: 'Préformation', description: 'Préparer la suite' },
            ].filter(item => data.formations.some(f => f.category === item.category)).map(item => (
              <Link key={item.label} to={APP_ROUTES.formations + '?categorie=' + encodeURIComponent(item.category) + ('search' in item ? '&q=' + encodeURIComponent(item.search ?? '') : '')}
                className="group flex flex-col justify-between gap-2 rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-[var(--color-bg-page)] p-4 md:p-5 hover:border-[var(--color-brand-700)] hover:bg-[var(--color-brand-50)] transition-colors">
                <span className="font-display font-bold text-[var(--color-brand-950)]">{item.label}</span>
                <span className="text-sm text-[var(--color-text-secondary)]">{item.description}</span>
                <ArrowRight className="w-4 h-4 text-[var(--color-brand-700)]" aria-hidden="true" />
              </Link>
            ))}
          </div>
          <Link to={APP_ROUTES.formations} className="inline-flex items-center gap-2 font-semibold text-[var(--color-brand-700)]">Voir toutes les formations <ArrowRight className="w-4 h-4" aria-hidden="true" /></Link>
        </div>
      </section>
      <WhyChooseUs items={data.advantages} />
      <CentresPreview centres={data.centres} formations={data.formations} />
      <AutoEcoleSpotlight formations={data.formations} />
      <InstitutionPreview institution={data.institution} />
      <FeaturedCarousel formations={data.featured} centres={data.centres} />
      <AnnouncementsSection announcements={data.announcements} />
      {appConfig.showTestimonialsSection && (
        <TestimonialsSection testimonials={data.testimonials} />
      )}
      <FinalCta />
      <FaqSection items={data.faq} />
    </>
  );
}
