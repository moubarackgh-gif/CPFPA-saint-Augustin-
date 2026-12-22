import { ArrowRight, ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { FocusEvent, KeyboardEvent, TouchEvent } from 'react';
import { APP_ROUTES, buildRegistrationHref } from '../../../app/routes';
import { getDemoStore, subscribeDemoStore } from '../../../repositories/demo/demoStore';
import type { Formation, TrainingCentre } from '../../../types/domain';
import { clampCarouselInterval } from '../../../utils/validation';
import { LinkButton } from '../../../components/ui/Button';
import { ImageWithFallback } from '../../../components/ui/ImageWithFallback';
import { SectionHeader } from '../../../components/ui/SectionHeader';

interface FeaturedCarouselProps {
  formations: Formation[];
  centres: TrainingCentre[];
  configuredIntervalSeconds?: number;
}

type SlideDirection = 'next' | 'prev';

const TRANSITION_MS = 800;
const SWIPE_THRESHOLD_PX = 45;

export function FeaturedCarousel({
  formations,
  centres,
  configuredIntervalSeconds,
}: FeaturedCarouselProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [leavingIndex, setLeavingIndex] = useState<number | null>(null);
  const [direction, setDirection] = useState<SlideDirection>('next');
  const [intervalSeconds, setIntervalSeconds] = useState(() =>
    clampCarouselInterval(
      configuredIntervalSeconds ?? getDemoStore().carousel.intervalSeconds,
    ),
  );
  const [isUserPaused, setIsUserPaused] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [hasFocus, setHasFocus] = useState(false);
  const [isTouching, setIsTouching] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const [cycleKey, setCycleKey] = useState(0);

  const transitionTimerRef = useRef<number | null>(null);
  const touchStartXRef = useRef<number | null>(null);
  const touchStartYRef = useRef<number | null>(null);

  const total = formations.length;

  useEffect(() => {
    if (configuredIntervalSeconds !== undefined) {
      const nextInterval = clampCarouselInterval(configuredIntervalSeconds);
      setIntervalSeconds((prev) => (prev === nextInterval ? prev : nextInterval));
    }
  }, [configuredIntervalSeconds]);

  useEffect(() => {
    return subscribeDemoStore(() => {
      if (configuredIntervalSeconds !== undefined) return;
      const nextInterval = clampCarouselInterval(getDemoStore().carousel.intervalSeconds);
      setIntervalSeconds((prev) => (prev === nextInterval ? prev : nextInterval));
    });
  }, [configuredIntervalSeconds]);

  useEffect(() => {
    if (total === 0) return;
    if (activeIndex >= total) {
      setActiveIndex(0);
      setLeavingIndex(null);
    }
  }, [activeIndex, total]);

  const centresById = useMemo(() => {
    const map = new Map<string, TrainingCentre>();
    centres.forEach((centre) => map.set(centre.id, centre));
    return map;
  }, [centres]);

  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setPrefersReducedMotion(mediaQuery.matches);
    update();
    mediaQuery.addEventListener('change', update);
    return () => mediaQuery.removeEventListener('change', update);
  }, []);

  useEffect(() => {
    return () => {
      if (transitionTimerRef.current !== null) {
        window.clearTimeout(transitionTimerRef.current);
      }
    };
  }, []);

  // Préchargement raisonnable des images suivante et précédente
  useEffect(() => {
    if (total <= 1) return;
    const indicesToPreload = [
      (activeIndex + 1) % total,
      (activeIndex - 1 + total) % total,
    ];
    indicesToPreload.forEach((idx) => {
      const url = formations[idx]?.imageUrl;
      if (!url) return;
      const preloader = new Image();
      preloader.src = url;
    });
  }, [activeIndex, formations, total]);

  const goToSlide = useCallback(
    (nextIdx: number, dir: SlideDirection) => {
      if (total <= 1 || nextIdx === activeIndex) return;
      if (transitionTimerRef.current !== null) {
        window.clearTimeout(transitionTimerRef.current);
        transitionTimerRef.current = null;
      }

      if (prefersReducedMotion) {
        setLeavingIndex(null);
        setActiveIndex(nextIdx);
        setCycleKey((k) => k + 1);
        return;
      }

      setDirection(dir);
      setLeavingIndex(activeIndex);
      setActiveIndex(nextIdx);
      setCycleKey((k) => k + 1);

      transitionTimerRef.current = window.setTimeout(() => {
        setLeavingIndex(null);
        transitionTimerRef.current = null;
      }, TRANSITION_MS);
    },
    [activeIndex, prefersReducedMotion, total],
  );

  const handleNext = useCallback(() => {
    if (total > 1) goToSlide((activeIndex + 1) % total, 'next');
  }, [activeIndex, goToSlide, total]);

  const handlePrev = useCallback(() => {
    if (total > 1) goToSlide((activeIndex - 1 + total) % total, 'prev');
  }, [activeIndex, goToSlide, total]);

  const autoPlayActive = !isUserPaused && !isHovered && !hasFocus && !isTouching && !prefersReducedMotion && total > 1;

  useEffect(() => {
    if (!autoPlayActive) return;
    const timer = window.setTimeout(() => {
      handleNext();
    }, intervalSeconds * 1000);
    return () => window.clearTimeout(timer);
  }, [autoPlayActive, cycleKey, handleNext, intervalSeconds]);

  function handleBlur(event: FocusEvent<HTMLDivElement>) {
    if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
      setHasFocus(false);
    }
  }

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const target = event.target as HTMLElement | null;
    if (
      target &&
      (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT')
    ) {
      return;
    }

    if (event.key === 'ArrowRight') {
      event.preventDefault();
      handleNext();
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      handlePrev();
    }
  }

  function handleTouchStart(event: TouchEvent<HTMLDivElement>) {
    const touch = event.changedTouches[0];
    touchStartXRef.current = touch?.clientX ?? null;
    touchStartYRef.current = touch?.clientY ?? null;
    setIsTouching(true);
  }

  function handleTouchCancel() {
    touchStartXRef.current = null;
    touchStartYRef.current = null;
    setIsTouching(false);
  }

  function handleTouchEnd(event: TouchEvent<HTMLDivElement>) {
    const startX = touchStartXRef.current;
    const startY = touchStartYRef.current;
    const touch = event.changedTouches[0];
    const endX = touch?.clientX ?? null;
    const endY = touch?.clientY ?? null;

    touchStartXRef.current = null;
    touchStartYRef.current = null;
    setIsTouching(false);

    if (startX === null || endX === null) return;
    const deltaX = startX - endX;
    const deltaY = startY !== null && endY !== null ? startY - endY : 0;

    if (Math.abs(deltaX) >= SWIPE_THRESHOLD_PX && Math.abs(deltaX) > Math.abs(deltaY)) {
      if (deltaX > 0) handleNext();
      else handlePrev();
    }
  }

  if (total === 0) return null;

  function renderSlideContent(formation: Formation) {
    const associatedCentres = formation.centreIds
      .map((id) => centresById.get(id)?.city)
      .filter((name): name is string => Boolean(name));

    return (
      <article className="grid grid-cols-1 lg:grid-cols-[45%_55%] items-stretch bg-white lg:h-[460px]">
        {/* Zone d'informations à gauche sur ordinateur (45 %), sous l'image sur mobile */}
        <div className="order-2 lg:order-1 min-w-0 min-h-[310px] sm:min-h-[290px] lg:min-h-0 p-6 sm:p-8 lg:p-10 xl:p-11 flex flex-col justify-between gap-6 bg-white">
          <div className="space-y-4">
            <p className="text-xs font-semibold tracking-wide uppercase text-[var(--color-accent-700)]">
              {formation.category}
              <span aria-hidden="true" className="mx-2 text-[var(--color-border-strong)]">·</span>
              <span className="normal-case tracking-normal font-medium text-[var(--color-text-muted)]">
                {formation.availability}
              </span>
            </p>

            <h3 className="font-display font-bold text-2xl sm:text-[27px] lg:text-[30px] leading-[1.18] tracking-tight text-[var(--color-brand-950)]">
              {formation.title}
            </h3>

            <p className="text-[15px] leading-relaxed text-[var(--color-text-secondary)] line-clamp-3">
              {formation.shortDescription}
            </p>

            <dl className="pt-4 border-t border-[var(--color-border)] grid grid-cols-2 gap-4 text-sm">
              <div>
                <dt className="text-xs text-[var(--color-text-muted)]">Durée</dt>
                <dd className="font-display font-semibold text-[var(--color-brand-950)] mt-0.5 tabular-nums">
                  {formation.duration}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-[var(--color-text-muted)]">
                  Centre{associatedCentres.length > 1 ? 's' : ''}
                </dt>
                <dd className="font-medium text-[var(--color-brand-950)] mt-0.5 line-clamp-2">
                  {associatedCentres.join(', ')}
                </dd>
              </div>
            </dl>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <LinkButton
              to={APP_ROUTES.formationDetail(formation.slug)}
              variant="secondary"
              size="md"
              className="whitespace-nowrap shrink-0"
            >
              Découvrir
            </LinkButton>
            <LinkButton
              to={buildRegistrationHref(formation.slug)}
              variant="accent"
              size="md"
              className="whitespace-nowrap shrink-0"
            >
              S'inscrire
            </LinkButton>
          </div>
        </div>

        {/* Image professionnelle à droite sur ordinateur (55 %), au-dessus sur mobile */}
        <div className="order-1 lg:order-2 relative aspect-[16/10] lg:aspect-auto lg:h-full bg-[var(--color-brand-900)] overflow-hidden">
          <ImageWithFallback
            src={formation.imageUrl}
            alt={formation.imageAlt}
            fallbackTitle={formation.title}
            loading="eager"
            className="w-full h-full object-cover object-center"
          />
        </div>
      </article>
    );
  }

  const safeActiveIndex = activeIndex < total ? activeIndex : 0;
  const currentFormation = formations[safeActiveIndex];
  const leavingFormation = leavingIndex !== null && leavingIndex < total ? formations[leavingIndex] : null;

  return (
    <section
      id="formations-a-la-une"
      className="site-section bg-[var(--color-bg-page)] border-b border-[var(--color-border)]"
      aria-roledescription="carousel"
      aria-label="Formations à la une"
    >
      <div className="site-container space-y-8">
        <SectionHeader
          kicker="Formations à la une"
          title="Explorez nos parcours phares"
          description="Une formation présentée à la fois avec transition horizontale fluide. Faites glisser sur mobile ou utilisez les flèches et le clavier pour parcourir la sélection."
        />

        {/* Zone interactive : pause au survol, au focus ou au geste tactile */}
        <div
          tabIndex={0}
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
          onFocus={() => setHasFocus(true)}
          onBlur={handleBlur}
          onKeyDown={handleKeyDown}
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
          onTouchCancel={handleTouchCancel}
          className="space-y-5 rounded-[var(--radius-xl)] focus-visible:outline-2 focus-visible:outline-[var(--color-accent-600)] focus-visible:outline-offset-4"
        >
          <div className="carousel-viewport border border-[var(--color-border)] shadow-[var(--shadow-card)]">
            <div className="carousel-stage">
              {leavingFormation && (
                <div
                  key={`leaving-${leavingFormation.id}-${cycleKey}`}
                  aria-hidden="true"
                  inert
                  className={`carousel-slide ${
                    direction === 'next' ? 'carousel-exit-next' : 'carousel-exit-prev'
                  }`}
                >
                  {renderSlideContent(leavingFormation)}
                </div>
              )}

              <div
                key={`active-${currentFormation.id}-${cycleKey}`}
                role="group"
                aria-roledescription="diapositive"
                aria-label={`Diapositive ${safeActiveIndex + 1} sur ${total} : ${currentFormation.title}`}
                className={`carousel-slide ${
                  leavingFormation
                    ? direction === 'next'
                      ? 'carousel-enter-next'
                      : 'carousel-enter-prev'
                    : ''
                }`}
              >
                {renderSlideContent(currentFormation)}
              </div>
            </div>
          </div>

          {/* Barre de contrôle : indicateurs de position, pause/reprise et flèches */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="flex items-center gap-2.5 flex-wrap" role="tablist" aria-label="Choisir une formation">
              {formations.map((item, idx) => {
                const isActive = idx === safeActiveIndex;
                return (
                  <button
                    key={item.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    aria-label={`Afficher ${item.title} (${idx + 1}/${total})`}
                    onClick={() =>
                      goToSlide(idx, idx > safeActiveIndex ? 'next' : 'prev')
                    }
                    className={`relative flex items-center cursor-pointer bg-transparent min-h-[28px] py-2 transition-all duration-300 ${
                      isActive ? 'w-14' : 'w-7'
                    }`}
                  >
                    <span
                      className={`block h-1.5 w-full rounded-full overflow-hidden ${
                        isActive
                          ? 'bg-[var(--color-brand-100)] border border-[var(--color-border-strong)]/70'
                          : 'bg-[var(--color-border-strong)]/75 hover:bg-[var(--color-brand-700)]/60'
                      }`}
                    >
                      {isActive && (
                        <span
                          key={`progress-${cycleKey}-${intervalSeconds}-${autoPlayActive}`}
                          className={`block h-full w-full rounded-full bg-[var(--color-brand-900)] ${
                            autoPlayActive ? 'carousel-progress-fill' : ''
                          }`}
                          style={
                            autoPlayActive
                              ? { animationDuration: `${intervalSeconds}s` }
                              : undefined
                          }
                        />
                      )}
                    </span>
                  </button>
                );
              })}
              <span className="ml-1 text-xs font-medium text-[var(--color-text-muted)] tabular-nums">
                {safeActiveIndex + 1} / {total}
              </span>
            </div>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                aria-pressed={isUserPaused}
                aria-label={
                  isUserPaused
                    ? 'Reprendre le défilement automatique'
                    : 'Mettre le défilement en pause'
                }
                onClick={() => setIsUserPaused((p) => !p)}
                className="inline-flex items-center gap-2 h-11 px-3.5 rounded-[var(--radius-md)] border border-[var(--color-border-strong)] bg-white text-xs font-medium text-[var(--color-brand-900)] hover:bg-[var(--color-brand-50)] cursor-pointer transition-colors whitespace-nowrap shrink-0"
              >
                {isUserPaused ? (
                  <>
                    <Play className="w-4 h-4" aria-hidden="true" />
                    <span>Reprendre</span>
                  </>
                ) : (
                  <>
                    <Pause className="w-4 h-4" aria-hidden="true" />
                    <span>Pause</span>
                  </>
                )}
              </button>

              <button
                type="button"
                aria-label="Formation précédente"
                onClick={handlePrev}
                className="inline-flex items-center justify-center w-11 h-11 rounded-[var(--radius-md)] border border-[var(--color-border-strong)] bg-white text-[var(--color-brand-900)] hover:bg-[var(--color-brand-50)] cursor-pointer transition-colors shrink-0"
              >
                <ChevronLeft className="w-5 h-5" aria-hidden="true" />
              </button>

              <button
                type="button"
                aria-label="Formation suivante"
                onClick={handleNext}
                className="inline-flex items-center justify-center w-11 h-11 rounded-[var(--radius-md)] border border-[var(--color-border-strong)] bg-white text-[var(--color-brand-900)] hover:bg-[var(--color-brand-50)] cursor-pointer transition-colors shrink-0"
              >
                <ChevronRight className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>

        {/* Lien permanent sous le carrousel */}
        <div className="pt-2 flex justify-start sm:justify-center">
          <LinkButton
            to={APP_ROUTES.formations}
            variant="primary"
            size="md"
            className="whitespace-nowrap shrink-0"
          >
            <span>Voir toutes les formations</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </LinkButton>
        </div>
      </div>
    </section>
  );
}
