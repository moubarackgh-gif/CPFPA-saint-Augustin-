import { Award, BookOpenCheck, GraduationCap, Users } from 'lucide-react';
import { SectionHeader } from '../../../components/ui/SectionHeader';

const eventTypes = [
  {
    title: 'Soutenances',
    description:
      'Les apprenants présentent leurs travaux et valorisent les compétences acquises au cours de leur formation.',
    Icon: GraduationCap,
  },
  {
    title: 'Cérémonies et remises de diplômes',
    description:
      'Des moments pour célébrer les efforts, les parcours et les réussites de nos apprenants.',
    Icon: Award,
  },
  {
    title: 'Ateliers et activités pratiques',
    description:
      'Des occasions de mettre les connaissances en pratique et de partager des expériences.',
    Icon: BookOpenCheck,
  },
  {
    title: 'Rencontres et conférences',
    description:
      'Des temps d’échange pour découvrir, apprendre et enrichir les connaissances.',
    Icon: Users,
  },
];

const eventImages = [
  'https://i.ibb.co/nsVRLbHn/IMG-20261223-WA0006.jpg',
  'https://i.ibb.co/XfTkJkJh/IMG-20261223-WA0009.jpg',
  'https://i.ibb.co/6051PM3D/IMG-20261223-WA0010.jpg',
  'https://i.ibb.co/PvZv9694/IMG-20261223-WA0012.jpg',
];

export function InstitutionEventsSection() {
  return (
    <section className="site-section bg-white border-b border-[var(--color-border)]">
      <div className="site-container space-y-10">
        <SectionHeader
          kicker="La vie au CPFPA"
          title="La vie de notre établissement"
          description="Découvrez les événements et les temps forts qui rythment la vie du CPFPA Saint-Augustin."
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {eventTypes.map(({ title, description, Icon }) => (
            <article
              key={title}
              className="rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-[var(--color-bg-page)] p-6 flex flex-col gap-4"
            >
              <div className="w-12 h-12 rounded-full bg-[var(--color-brand-50)] text-[var(--color-brand-900)] flex items-center justify-center">
                <Icon className="w-6 h-6" aria-hidden="true" />
              </div>
              <div className="space-y-2">
                <h3 className="font-display font-semibold text-lg leading-snug text-[var(--color-brand-950)]">
                  {title}
                </h3>
                <p className="text-sm leading-relaxed text-[var(--color-text-secondary)]">
                  {description}
                </p>
              </div>
            </article>
          ))}
        </div>

        <div
          className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5"
          aria-label="Photos des événements du CPFPA Saint-Augustin"
        >
          {eventImages.map((src, index) => (
            <figure
              key={src}
              className="overflow-hidden rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-[var(--color-bg-page)]"
            >
              <img
                src={src}
                alt={`Photo ${index + 1} des événements du CPFPA Saint-Augustin`}
                loading="lazy"
                decoding="async"
                className="w-full aspect-[4/3] object-cover"
              />
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
