import { ArrowRight } from 'lucide-react';
import { APP_ROUTES, buildRegistrationHref } from '../../../app/routes';
import type { InstitutionInfo } from '../../../types/domain';
import { LinkButton } from '../../../components/ui/Button';
import { ImageWithFallback } from '../../../components/ui/ImageWithFallback';

interface HeroBannerProps {
  institution: InstitutionInfo;
}

export function HeroBanner({ institution }: HeroBannerProps) {
  return (
    <section className="relative bg-[var(--color-brand-950)] text-white overflow-hidden">
      {/* Image de fond plein cadre avec voile de contraste mesuré */}
      <div className="absolute inset-0">
        <ImageWithFallback
          src={institution.heroImageUrl}
          alt={institution.heroImageAlt}
          loading="eager"
          fallbackTitle={institution.name}
          className="w-full h-full object-cover object-center"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#081c30]/94 via-[#0f2942]/82 to-[#0f2942]/40"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#081c30]/75 via-transparent to-transparent"
        />
      </div>

      <div className="relative site-container py-20 md:py-28 lg:py-32">
        <div className="max-w-2xl space-y-6">
          <p className="text-sm font-semibold text-[#f6be86] tracking-wide">
            {institution.name} · Cotonou, Porto-Novo &amp; Abomey-Calavi
          </p>

          <h1 className="font-display font-bold leading-[1.1] tracking-tight text-[var(--text-hero)] text-white">
            {institution.slogan}
          </h1>

          <p className="text-base md:text-lg leading-relaxed text-white/88 max-w-[60ch]">
            {institution.heroSummary}
          </p>

          <div className="pt-2 flex flex-col sm:flex-row sm:items-center gap-3.5">
            <LinkButton to={APP_ROUTES.formations} variant="accent" size="lg">
              <span>Découvrir nos formations</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </LinkButton>
            <LinkButton to={buildRegistrationHref()} variant="outlineInverse" size="lg">
              S'inscrire
            </LinkButton>
          </div>
        </div>
      </div>

    </section>
  );
}
