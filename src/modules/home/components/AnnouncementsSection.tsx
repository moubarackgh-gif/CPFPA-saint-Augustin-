import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { Announcement } from '../../../types/domain';
import { SectionHeader } from '../../../components/ui/SectionHeader';

interface AnnouncementsSectionProps {
  announcements: Announcement[];
}

export function AnnouncementsSection({ announcements }: AnnouncementsSectionProps) {
  return (
    <section className="site-section bg-white border-b border-[var(--color-border)]">
      <div className="site-container space-y-10">
        <SectionHeader
          kicker="Actualités et annonces"
          title="Calendrier des inscriptions et temps forts"
          description="Consultez les ouvertures de sessions, prochaines rentrées, dates limites et événements pédagogiques (calendrier fictif de démonstration)."
        />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {announcements.map((item) => (
            <article
              key={item.id}
              className="p-6 rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-[var(--color-bg-page)] flex flex-col justify-between gap-4"
            >
              <div className="space-y-2.5">
                <p className="text-xs font-medium text-[var(--color-accent-700)] tabular-nums">
                  {item.kind}
                  <span aria-hidden="true" className="mx-2 text-[var(--color-border-strong)]">·</span>
                  <span className="text-[var(--color-text-muted)]">{item.dateLabel}</span>
                </p>
                <h3 className="font-display font-semibold text-lg text-[var(--color-brand-950)] leading-snug">
                  {item.title}
                </h3>
                <p className="text-sm leading-relaxed text-[var(--color-text-secondary)]">
                  {item.summary}
                </p>
              </div>
              {item.relatedPath && item.relatedLabel && (
                <div className="pt-2">
                  <Link
                    to={item.relatedPath}
                    className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--color-brand-900)] hover:text-[var(--color-accent-700)] transition-colors"
                  >
                    <span>{item.relatedLabel}</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </Link>
                </div>
              )}
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
