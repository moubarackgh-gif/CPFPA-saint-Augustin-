import { useEffect, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { APP_ROUTES, buildRegistrationHref } from '../../../app/routes';
import autoEcoleImage from '../../../assets/images/formation_auto_ecole_1797911879525.jpg';
import type { Formation } from '../../../types/domain';
import { LinkButton } from '../../../components/ui/Button';
import { ImageWithFallback } from '../../../components/ui/ImageWithFallback';

interface AutoEcoleSpotlightProps {
  formations: Formation[];
}

const AUTO_ECOLE_SLIDES = [
  {
    src: autoEcoleImage,
    alt: 'Apprentissage de la conduite au CPFPA Saint-Augustin',
  },
  {
    src: 'https://i.ibb.co/rK9Zk0cF/file-00000000b9fc91f48ca00db0ca5d08fc.png',
    alt: 'Formations auto-école : apprentissage de la moto, de la voiture et du poids lourd',
  },
];

export function AutoEcoleSpotlight({ formations }: AutoEcoleSpotlightProps) {
  const drivingFormation = formations.find((item) => item.category === 'Auto-école');
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const updateMotionPreference = () => setPrefersReducedMotion(mediaQuery.matches);
    updateMotionPreference();
    mediaQuery.addEventListener('change', updateMotionPreference);
    return () => mediaQuery.removeEventListener('change', updateMotionPreference);
  }, []);

  useEffect(() => {
    if (isPaused || prefersReducedMotion || AUTO_ECOLE_SLIDES.length < 2) return;
    const timer = window.setInterval(() => {
      setActiveImageIndex((current) => (current + 1) % AUTO_ECOLE_SLIDES.length);
    }, 5000);
    return () => window.clearInterval(timer);
  }, [isPaused, prefersReducedMotion]);

  if (!drivingFormation) return null;

  return (
    <section className="site-section bg-[var(--color-brand-50)] border-y border-[var(--color-border)]">
      <div className="site-container">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          <div className="lg:col-span-5">
            <div
              className="relative aspect-[16/10] rounded-[var(--radius-lg)] overflow-hidden bg-[var(--color-brand-100)] border border-[var(--color-border)] shadow-[var(--shadow-card)]"
              aria-label="Galerie d'images de la formation auto-école"
              aria-roledescription="carrousel"
              onMouseEnter={() => setIsPaused(true)}
              onMouseLeave={() => setIsPaused(false)}
              onFocus={() => setIsPaused(true)}
              onBlur={(event) => {
                if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
                  setIsPaused(false);
                }
              }}
              tabIndex={0}
            >
              {AUTO_ECOLE_SLIDES.map((slide, index) => (
                <div
                  key={slide.src}
                  aria-hidden={index !== activeImageIndex}
                  className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${
                    index === activeImageIndex ? 'opacity-100' : 'opacity-0'
                  }`}
                >
                  <ImageWithFallback
                    src={slide.src}
                    alt={slide.alt}
                    fallbackTitle="Auto-école CPFPA Saint-Augustin"
                    className="w-full h-full object-cover object-center"
                  />
                </div>
              ))}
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
