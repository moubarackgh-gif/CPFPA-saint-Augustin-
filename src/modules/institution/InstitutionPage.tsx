import { ArrowRight } from 'lucide-react';
import { useEffect, useState } from 'react';
import { APP_ROUTES, buildRegistrationHref } from '../../app/routes';
import { useDocumentMeta } from '../../hooks/useDocumentMeta';
import { contentService } from '../../services/contentService';
import type { AdvantageItem, InstitutionInfo } from '../../types/domain';
import { Breadcrumb } from '../../components/ui/Breadcrumb';
import { LinkButton } from '../../components/ui/Button';
import { DemoNoticeBanner } from '../../components/ui/DemoNoticeBanner';
import { ImageWithFallback } from '../../components/ui/ImageWithFallback';

export function InstitutionPage() {
  useDocumentMeta({
    title: "L'établissement — Institut Horizon Formation",
    description:
      "Mission, vision, approche pédagogique et domaines de formation de l'Institut Horizon Formation.",
  });

  const [institution, setInstitution] = useState<InstitutionInfo | null>(null);
  const [advantages, setAdvantages] = useState<AdvantageItem[]>([]);

  useEffect(() => {
    Promise.all([contentService.getInstitution(), contentService.getAdvantages()])
      .then(([inst, adv]) => {
        setInstitution(inst);
        setAdvantages(adv);
      })
      .catch(() => {});
  }, []);

  if (!institution) {
    return (
      <div className="site-container py-24 text-center text-sm text-[var(--color-text-muted)]">
        Chargement de la présentation…
      </div>
    );
  }

  return (
    <>
      <section className="bg-[var(--color-brand-900)] text-white py-12 md:py-16">
        <div className="site-container">
          <Breadcrumb
            inverse
            entries={[
              { label: 'Accueil', to: APP_ROUTES.home },
              { label: "L'établissement" },
            ]}
          />
          <h1 className="font-display font-bold text-3xl md:text-4xl tracking-tight leading-tight">
            {institution.name}
          </h1>
          <p className="mt-3 text-base md:text-lg text-[var(--color-text-inverse-muted)] max-w-[65ch]">
            {institution.slogan}
          </p>
        </div>
      </section>

      <section className="site-section">
        <div className="site-container space-y-14">
          <DemoNoticeBanner />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
            <div className="lg:col-span-6 aspect-[16/10] lg:aspect-auto rounded-[var(--radius-xl)] overflow-hidden border border-[var(--color-border)] bg-[var(--color-brand-900)]">
              <ImageWithFallback
                src={institution.heroImageUrl}
                alt={institution.heroImageAlt}
                fallbackTitle={institution.name}
                className="w-full h-full object-cover object-center"
              />
            </div>

            <div className="lg:col-span-6 flex flex-col justify-center space-y-6">
              <div className="space-y-2">
                <p className="text-sm font-semibold text-[var(--color-accent-700)]">Notre mission</p>
                <h2 className="font-display font-bold text-2xl text-[var(--color-brand-950)]">
                  Former avec méthode et proximité
                </h2>
                <p className="text-base leading-relaxed text-[var(--color-text-secondary)]">
                  {institution.mission}
                </p>
              </div>

              <div className="space-y-2 pt-4 border-t border-[var(--color-border)]">
                <h3 className="font-display font-semibold text-lg text-[var(--color-brand-950)]">
                  Notre vision
                </h3>
                <p className="text-[15px] leading-relaxed text-[var(--color-text-secondary)]">
                  {institution.vision}
                </p>
              </div>

              <div className="space-y-2 pt-4 border-t border-[var(--color-border)]">
                <h3 className="font-display font-semibold text-lg text-[var(--color-brand-950)]">
                  Approche pédagogique
                </h3>
                <p className="text-[15px] leading-relaxed text-[var(--color-text-secondary)]">
                  {institution.pedagogicalApproach}
                </p>
              </div>
            </div>
          </div>

          {/* Domaines */}
          <div className="space-y-6 pt-8 border-t border-[var(--color-border)]">
            <h2 className="font-display font-bold text-2xl text-[var(--color-brand-950)]">
              Nos quatre domaines d'intervention
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {institution.trainingDomains.map((domain, idx) => (
                <div
                  key={domain.id}
                  className="bg-white border border-[var(--color-border)] rounded-[var(--radius-lg)] p-6 space-y-3"
                >
                  <p className="text-xs font-semibold text-[var(--color-accent-700)] tabular-nums">
                    0{idx + 1}.
                  </p>
                  <h3 className="font-display font-bold text-lg text-[var(--color-brand-950)]">
                    {domain.title}
                  </h3>
                  <p className="text-sm leading-relaxed text-[var(--color-text-secondary)]">
                    {domain.description}
                  </p>
                  <LinkButton
                    to={`${APP_ROUTES.formations}?categorie=${encodeURIComponent(domain.categoryFilter)}`}
                    variant="ghost"
                    size="sm"
                    className="!px-0"
                  >
                    <span>Explorer cette filière</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </LinkButton>
                </div>
              ))}
            </div>
          </div>

          {/* Engagements */}
          <div className="space-y-6 pt-8 border-t border-[var(--color-border)]">
            <h2 className="font-display font-bold text-2xl text-[var(--color-brand-950)]">
              Nos engagements de démonstration
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {advantages.map((adv) => (
                <div
                  key={adv.id}
                  className="p-5 rounded-[var(--radius-lg)] bg-white border border-[var(--color-border)] space-y-2"
                >
                  <p className="text-xs font-bold text-[var(--color-accent-700)] tabular-nums">
                    {adv.index}.
                  </p>
                  <h3 className="font-display font-semibold text-base text-[var(--color-brand-950)]">
                    {adv.title}
                  </h3>
                  <p className="text-sm text-[var(--color-text-secondary)] leading-relaxed">
                    {adv.description}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-[var(--color-brand-50)] border border-[var(--color-border)] rounded-[var(--radius-xl)] p-8 flex flex-col md:flex-row md:items-center md:justify-between gap-6">
            <div className="space-y-1.5 max-w-xl">
              <h2 className="font-display font-bold text-xl text-[var(--color-brand-950)]">
                Découvrir nos centres ou démarrer votre inscription
              </h2>
              <p className="text-sm text-[var(--color-text-secondary)]">
                Notre site fonctionne en autonomie et oriente les candidats vers la plateforme d'inscription existante.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <LinkButton to={APP_ROUTES.centres} variant="secondary" size="md">
                Nos centres
              </LinkButton>
              <LinkButton to={buildRegistrationHref()} variant="accent" size="md">
                S'inscrire
              </LinkButton>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
