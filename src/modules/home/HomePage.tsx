import { useEffect, useState } from 'react';
import { appConfig } from '../../app/config';
import { useDocumentMeta } from '../../hooks/useDocumentMeta';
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
import { InstitutionEventsSection } from './components/InstitutionEventsSection';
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
    title: 'CPFPA Saint-Augustin — Formations professionnelles',
    description:
      "Découvrez les formations professionnelles du CPFPA Saint-Augustin et les centres de formation présentés par l’établissement au Bénin.",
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
    return () => {
      active = false;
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
        Chargement du CPFPA SAINT AUGUSTIN…
      </div>
    );
  }

  return (
    <>
      <HeroBanner institution={data.institution} />
      <FeaturedCarousel formations={data.featured} centres={data.centres} />
      {data.advantages.length > 0 && <WhyChooseUs items={data.advantages} />}
      <InstitutionPreview institution={data.institution} />
      <CentresPreview centres={data.centres} formations={data.formations} />
      <AutoEcoleSpotlight formations={data.formations} />
      {data.announcements.length > 0 && <AnnouncementsSection announcements={data.announcements} />}
      {appConfig.showTestimonialsSection && data.testimonials.length > 0 && (
        <TestimonialsSection testimonials={data.testimonials} />
      )}
      <FinalCta whatsappHref={data.institution.contact.whatsappHref} />
      {data.faq.length > 0 && <FaqSection items={data.faq} />}
      <InstitutionEventsSection />
    </>
  );
}
