import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { APP_ROUTES } from '../../../app/routes';
import type { InstitutionInfo } from '../../../types/domain';
import { LinkButton } from '../../../components/ui/Button';
import { SectionHeader } from '../../../components/ui/SectionHeader';

interface InstitutionPreviewProps {
  institution: InstitutionInfo;
}

export function InstitutionPreview({ institution }: InstitutionPreviewProps) {
  return (
    <section className="site-section bg-white border-b border-[var(--color-border)]">
      <div className="site-container">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          <div className="lg:col-span-5 space-y-6">
            <SectionHeader
              kicker="L'établissement"
              title="Une pédagogie structurée autour des compétences et des métiers"
              description={institution.mission}
            />
            <div className="pt-1">
              <LinkButton to={APP_ROUTES.institution} variant="secondary" size="md">
                <span>En savoir plus</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </LinkButton>
            </div>
          </div>

          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-8 border-t lg:border-t-0 lg:border-l border-[var(--color-border)] pt-8 lg:pt-0 lg:pl-10">
            <div className="space-y-2">
              <h3 className="font-display font-semibold text-base text-[var(--color-brand-950)]">
                Notre vision
              </h3>
              <p className="text-sm leading-relaxed text-[var(--color-text-secondary)]">
                {institution.vision}
              </p>
            </div>

            <div className="space-y-2">
              <h3 className="font-display font-semibold text-base text-[var(--color-brand-950)]">
                Approche pédagogique
              </h3>
              <p className="text-sm leading-relaxed text-[var(--color-text-secondary)]">
                {institution.pedagogicalApproach}
              </p>
            </div>

            <div className="sm:col-span-2 pt-4 border-t border-[var(--color-border)]">
              <h3 className="font-display font-semibold text-base text-[var(--color-brand-950)] mb-4">
                Domaines de formation
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-4">
                {institution.trainingDomains.map((domain) => (
                  <Link
                    key={domain.id}
                    to={`${APP_ROUTES.formations}?categorie=${encodeURIComponent(domain.categoryFilter)}`}
                    className="group block space-y-1"
                  >
                    <span className="font-display font-semibold text-sm text-[var(--color-brand-900)] group-hover:text-[var(--color-accent-700)] inline-flex items-center gap-1.5 transition-colors">
                      {domain.title}
                      <ArrowRight
                        className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5"
                        aria-hidden="true"
                      />
                    </span>
                    <span className="text-xs leading-relaxed text-[var(--color-text-muted)] block">
                      {domain.description}
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
