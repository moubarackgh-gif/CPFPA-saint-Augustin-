import type { Testimonial } from '../../../types/domain';
import { SectionHeader } from '../../../components/ui/SectionHeader';

interface TestimonialsSectionProps {
  testimonials: Testimonial[];
}

export function TestimonialsSection({ testimonials }: TestimonialsSectionProps) {
  if (testimonials.length === 0) return null;

  return (
    <section className="site-section bg-[var(--color-brand-50)] border-b border-[var(--color-border)]">
      <div className="site-container space-y-10">
        <SectionHeader
          kicker="Témoignages (exemples fictifs)"
          title="Parcours d'apprenants et retours illustratifs"
          description="Section optionnelle et désactivable par configuration (VITE_SHOW_TESTIMONIALS=false). Les profils et propos ci-dessous sont explicitement fictifs."
        />

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {testimonials.map((item) => (
            <figure
              key={item.id}
              className="bg-white border border-[var(--color-border)] rounded-[var(--radius-lg)] p-6 flex flex-col justify-between gap-6"
            >
              <blockquote className="text-[15px] leading-relaxed text-[var(--color-text-secondary)]">
                « {item.quote} »
              </blockquote>
              <figcaption className="pt-4 border-t border-[var(--color-border)] space-y-1">
                <p className="font-display font-semibold text-sm text-[var(--color-brand-950)]">
                  {item.authorName}
                </p>
                <p className="text-xs text-[var(--color-text-muted)]">
                  {item.role}
                  <span aria-hidden="true" className="mx-1.5">·</span>
                  {item.programLabel}
                  <span aria-hidden="true" className="mx-1.5">·</span>
                  {item.centreLabel}
                </p>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
