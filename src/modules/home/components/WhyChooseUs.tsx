import type { AdvantageItem } from '../../../types/domain';
import { SectionHeader } from '../../../components/ui/SectionHeader';

interface WhyChooseUsProps {
  items: AdvantageItem[];
}

export function WhyChooseUs({ items }: WhyChooseUsProps) {
  return (
    <section className="site-section bg-white border-b border-[var(--color-border)]">
      <div className="site-container space-y-10">
        <SectionHeader
          kicker="Pourquoi choisir l'établissement"
          title="Un cadre pensé pour progresser durablement"
          description="Ces éléments présentent les engagements de démonstration de l'Institut Horizon Formation et seront remplacés par des données vérifiées avant publication."
        />

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {items.map((item) => (
            <article
              key={item.id}
              className="p-6 rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-[var(--color-bg-page)] flex flex-col justify-between gap-4"
            >
              <div className="space-y-3">
                <p className="font-display font-bold text-sm text-[var(--color-accent-700)] tabular-nums">
                  {item.index}.
                </p>
                <h3 className="font-display font-semibold text-lg text-[var(--color-brand-950)] leading-snug">
                  {item.title}
                </h3>
                <p className="text-sm leading-relaxed text-[var(--color-text-secondary)]">
                  {item.description}
                </p>
              </div>
              <p className="text-xs text-[var(--color-text-muted)] pt-3 border-t border-[var(--color-border)]">
                {item.detailNote}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
