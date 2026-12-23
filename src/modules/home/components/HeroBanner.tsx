import { ArrowRight, GraduationCap } from 'lucide-react';
import { APP_ROUTES, buildRegistrationHref } from '../../../app/routes';
import type { InstitutionInfo } from '../../../types/domain';
import { LinkButton } from '../../../components/ui/Button';
import { ImageWithFallback } from '../../../components/ui/ImageWithFallback';

interface HeroBannerProps {
  institution: InstitutionInfo;
}

export function HeroBanner({ institution }: HeroBannerProps) {
  return (
    <section className="relative overflow-hidden bg-[var(--color-brand-950)] text-white">
      <div className="absolute inset-0">
        <ImageWithFallback src={institution.heroImageUrl} alt={institution.heroImageAlt}
          loading="eager" fallbackTitle={institution.name}
          className="w-full h-full object-cover object-center" />
        <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-r from-[#081c30]/95 via-[#0f2942]/80 to-[#0f2942]/30" />
        <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-[#081c30]/65 to-transparent" />
      </div>
      <div className="relative site-container py-12 sm:py-16 lg:py-24">
        <div className="max-w-2xl space-y-4 sm:space-y-5">
          <p className="inline-flex items-center gap-2 text-sm font-semibold text-[#ffcf70]">
            <GraduationCap className="w-5 h-5" aria-hidden="true" />
            {institution.name}
          </p>
          <h1 className="font-display font-bold leading-[1.08] tracking-tight text-[clamp(2.15rem,4.5vw,3.8rem)] text-white">
            Se former aujourd’hui, réussir demain.
          </h1>
          <p className="text-base sm:text-lg leading-relaxed text-white/90 max-w-[55ch]">
            Un établissement dédié à la formation et au développement des compétences, nous vous accompagnons avec des parcours adaptés à vos ambitions et à votre avenir professionnel.
          </p>
          <div className="pt-2 flex flex-wrap items-center gap-3">
            <LinkButton to={buildRegistrationHref()} variant="accent" size="lg"
              className="!bg-[#FFB52E] !text-[#10243F] hover:!bg-[#ffc65b]">
              S'inscrire maintenant <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </LinkButton>
            <LinkButton to={APP_ROUTES.formations} variant="outlineInverse" size="lg">
              Découvrir les formations
            </LinkButton>
          </div>
        </div>
      </div>
    </section>
  );
}
