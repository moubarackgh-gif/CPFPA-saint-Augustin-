import { ArrowRight } from 'lucide-react';
import { APP_ROUTES, buildRegistrationHref } from '../../../app/routes';
import type { Formation } from '../../../types/domain';
import { LinkButton } from '../../../components/ui/Button';
import { ImageWithFallback } from '../../../components/ui/ImageWithFallback';

interface AutoEcoleSpotlightProps {
  formations: Formation[];
}

export function AutoEcoleSpotlight({ formations }: AutoEcoleSpotlightProps) {
  const drivingFormations = formations.filter((item) => item.category === 'Auto-école');
  if (drivingFormations.length === 0) return null;

  return (
    <section className="site-section bg-[var(--color-brand-900)] text-white">
      <div className="site-container space-y-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
          <div className="lg:col-span-8 space-y-3">
            <p className="text-sm font-semibold text-[#f6be86]">Pôle prioritaire · Auto-école</p>
            <h2 className="font-display font-bold tracking-tight leading-tight text-[var(--text-h2)] text-white">
              Apprenez à conduire en toute sécurité dans nos trois centres
            </h2>
            <p className="text-base leading-relaxed text-[var(--color-text-inverse-muted)] max-w-[65ch]">
              De la conduite automobile complète à la maîtrise utilitaire du triporteur, notre pôle auto-école associe séances de code structurées, manœuvres sur piste aménagée et accompagnement progressif en circulation réelle.
            </p>
          </div>
          <div className="lg:col-span-4 lg:flex lg:justify-end">
            <LinkButton
              to={`${APP_ROUTES.formations}?categorie=${encodeURIComponent('Auto-école')}`}
              variant="outlineInverse"
              size="md"
            >
              <span>Voir le pôle auto-école</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </LinkButton>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
          {drivingFormations.map((item) => (
            <article
              key={item.id}
              className="bg-white/[0.06] border border-white/15 rounded-[var(--radius-lg)] overflow-hidden flex flex-col"
            >
              <div className="aspect-[16/9] bg-[var(--color-brand-950)]">
                <ImageWithFallback
                  src={item.imageUrl}
                  alt={item.imageAlt}
                  fallbackTitle={item.title}
                  className="w-full h-full object-cover object-center"
                />
              </div>
              <div className="p-6 md:p-7 flex-1 flex flex-col justify-between gap-5">
                <div className="space-y-2.5">
                  <p className="text-xs font-medium text-[#f6be86] tabular-nums">
                    {item.duration}
                    <span aria-hidden="true" className="mx-2 text-white/35">·</span>
                    <span className="text-white/80">{item.availability}</span>
                    <span aria-hidden="true" className="mx-2 text-white/35">·</span>
                    <span className="text-white/80">{item.tuitionLabel}</span>
                  </p>
                  <h3 className="font-display font-bold text-xl text-white">
                    {item.title}
                  </h3>
                  <p className="text-sm leading-relaxed text-[var(--color-text-inverse-muted)]">
                    {item.shortDescription}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-white/12">
                  <LinkButton
                    to={APP_ROUTES.formationDetail(item.slug)}
                    variant="outlineInverse"
                    size="sm"
                  >
                    Découvrir
                  </LinkButton>
                  <LinkButton
                    to={buildRegistrationHref(item.slug)}
                    variant="accent"
                    size="sm"
                  >
                    S'inscrire
                  </LinkButton>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
