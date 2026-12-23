import { ArrowRight } from 'lucide-react';
import { APP_ROUTES } from '../../../app/routes';
import type { FaqItem } from '../../../types/domain';
import { Accordion } from '../../../components/ui/Accordion';
import { LinkButton } from '../../../components/ui/Button';
import { SectionHeader } from '../../../components/ui/SectionHeader';

interface FaqSectionProps {
  items: FaqItem[];
}

export function FaqSection({ items }: FaqSectionProps) {
  if (items.length === 0) return null;
  return (
    <section className="site-section bg-white border-b border-[var(--color-border)]">
      <div className="site-container">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12">
          <div className="lg:col-span-4 space-y-5">
            <SectionHeader
              kicker="Questions fréquentes"
              title="Tout savoir avant de vous inscrire"
              description="Une question spécifique sur un centre, les créneaux d'auto-école ou le fonctionnement des inscriptions ?"
            />
            <LinkButton to={APP_ROUTES.contact} variant="secondary" size="md">
              <span>Nous contacter</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </LinkButton>
          </div>

          <div className="lg:col-span-8">
            <Accordion items={items} />
          </div>
        </div>
      </div>
    </section>
  );
}
