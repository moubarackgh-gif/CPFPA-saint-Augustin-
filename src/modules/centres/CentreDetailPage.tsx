import { ArrowLeft, ArrowRight, Check, Clock, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { APP_ROUTES, buildRegistrationHref } from '../../app/routes';
import { useDocumentMeta } from '../../hooks/useDocumentMeta';
import { trackEvent } from '../analytics/analyticsService';
import { centreService } from '../../services/centreService';
import { contentService } from '../../services/contentService';
import { formationService } from '../../services/formationService';
import type { Formation, TrainingCentre } from '../../types/domain';
import { Breadcrumb } from '../../components/ui/Breadcrumb';
import { LinkButton } from '../../components/ui/Button';
import { CentreArtwork } from '../../components/ui/CentreArtwork';
import { ImageWithFallback } from '../../components/ui/ImageWithFallback';

export function CentreDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const [centre, setCentre] = useState<TrainingCentre | null>(null);
  const [formations, setFormations] = useState<Formation[]>([]);
  const [generalRegistrationUrl, setGeneralRegistrationUrl] = useState('');
  const [loading, setLoading] = useState(true);

  useDocumentMeta({
    title: centre
      ? `${centre.name} — CPFPA Saint-Augustin`
      : 'Centre de formation — CPFPA Saint-Augustin',
    description: centre
      ? centre.shortDescription
      : "Coordonnées, informations et formations publiées pour ce centre du CPFPA Saint-Augustin.",
  });

  useEffect(() => {
    let active = true;
    setLoading(true);

    async function load() {
      if (!slug) {
        setCentre(null);
        setLoading(false);
        return;
      }

      const found = await centreService.getBySlug(slug);
      if (!active) return;

      if (!found) {
        setCentre(null);
        setLoading(false);
        return;
      }

      trackEvent('centre_view', { slug: found.slug, city: found.city });

      const [associated, institution] = await Promise.all([
        formationService.listByCentre(found.id),
        contentService.getInstitution(),
      ]);
      if (!active) return;
      setCentre(found);
      setFormations(associated);
      setGeneralRegistrationUrl(institution.generalRegistrationUrl ?? '');
      setLoading(false);
    }

    load().catch(() => {
      if (active) setLoading(false);
    });

    return () => {
      active = false;
    };
  }, [slug]);

  if (loading) {
    return (
      <div className="site-container py-24 text-center text-sm text-[var(--color-text-muted)]">
        Chargement de la fiche du centre…
      </div>
    );
  }

  if (!centre) {
    return (
      <div className="site-container py-24 text-center space-y-5">
        <h1 className="font-display font-bold text-2xl text-[var(--color-brand-950)]">
          Centre introuvable
        </h1>
        <LinkButton to={APP_ROUTES.centres} variant="primary" size="md">
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Voir tous les centres</span>
        </LinkButton>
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
              { label: 'Nos centres', to: APP_ROUTES.centres },
              { label: centre.name },
            ]}
          />
          <p className="text-sm font-semibold text-[#f6be86] mb-2">
            {centre.city}{centre.district ? ` · ${centre.district}` : ''}
          </p>
          <h1 className="font-display font-bold text-3xl md:text-4xl tracking-tight leading-tight">
            {centre.name}
          </h1>
          <p className="mt-3 text-base text-[var(--color-text-inverse-muted)] max-w-[65ch]">
            {centre.shortDescription}
          </p>
        </div>
      </section>

      <section className="site-section">
        <div className="site-container space-y-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            <div className="lg:col-span-8 space-y-8">
              <div className="aspect-[16/9] rounded-[var(--radius-xl)] overflow-hidden border border-[var(--color-border)]">
                <CentreArtwork centre={centre} className="w-full h-full" />
              </div>

              <div className="space-y-3">
                <h2 className="font-display font-bold text-2xl text-[var(--color-brand-950)]">
                  À propos de ce centre
                </h2>
                <p className="text-base leading-relaxed text-[var(--color-text-secondary)] max-w-[70ch]">
                  {centre.fullDescription}
                </p>
              </div>

              <div className="space-y-4 pt-6 border-t border-[var(--color-border)]">
                <h2 className="font-display font-bold text-xl text-[var(--color-brand-950)]">
                  Équipements et espaces pédagogiques
                </h2>
                <ul className="space-y-2.5">
                  {centre.facilities.map((facility) => (
                    <li key={facility} className="flex items-start gap-3 text-[15px] text-[var(--color-text-secondary)]">
                      <Check className="w-5 h-5 mt-0.5 shrink-0 text-[var(--color-brand-700)]" aria-hidden="true" />
                      <span>{facility}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <aside className="lg:col-span-4 bg-white border border-[var(--color-border)] rounded-[var(--radius-lg)] p-6 space-y-5 shadow-[var(--shadow-card)]">
              <h2 className="font-display font-bold text-lg text-[var(--color-brand-950)]">
                Coordonnées du centre
              </h2>
              <ul className="space-y-3.5 text-sm text-[var(--color-text-secondary)]">
                <li className="flex items-start gap-3">
                  <MapPin className="w-4 h-4 mt-0.5 shrink-0 text-[var(--color-accent-600)]" aria-hidden="true" />
                  {centre.address && <span>{centre.address}</span>}
                </li>
                <li className="flex items-start gap-3">
                  <Clock className="w-4 h-4 mt-0.5 shrink-0 text-[var(--color-accent-600)]" aria-hidden="true" />
                  {centre.openingHours && <span>{centre.openingHours}</span>}
                </li>
                <li className="flex items-center gap-3">
                  <Phone className="w-4 h-4 shrink-0 text-[var(--color-accent-600)]" aria-hidden="true" />
                  <a href={`tel:${centre.phone.replace(/\s+/g, '')}`} className="tabular-nums hover:text-[var(--color-brand-900)]">
                    {centre.phone}
                  </a>
                </li>
                <li className="flex items-center gap-3">
                  <MessageCircle className="w-4 h-4 shrink-0 text-[var(--color-accent-600)]" aria-hidden="true" />
                  <span className="tabular-nums">WhatsApp : {centre.whatsapp}</span>
                </li>
                <li className="flex items-center gap-3">
                  <Mail className="w-4 h-4 shrink-0 text-[var(--color-accent-600)]" aria-hidden="true" />
                  <a href={`mailto:${centre.email}`} className="hover:text-[var(--color-brand-900)]">
                    {centre.email}
                  </a>
                </li>
              </ul>

              <div className="pt-3 space-y-3 border-t border-[var(--color-border)]">
                <LinkButton
                  to={buildRegistrationHref(undefined, centre.id, generalRegistrationUrl)}
                  variant="accent"
                  size="md"
                  className="w-full"
                >
                  S'inscrire dans ce centre
                </LinkButton>
                <LinkButton to={APP_ROUTES.assistant} variant="secondary" size="md" className="w-full">
                  Poser une question à l’assistant
                </LinkButton>
              </div>
            </aside>
          </div>

          {/* Formations proposées dans ce centre */}
          <div className="pt-10 border-t border-[var(--color-border)] space-y-6">
            <h2 className="font-display font-bold text-2xl text-[var(--color-brand-950)]">
              Formations disponibles à {centre.city} ({formations.length})
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {formations.map((item) => (
                <article
                  key={item.id}
                  className="bg-white border border-[var(--color-border)] rounded-[var(--radius-lg)] overflow-hidden flex flex-col"
                >
                  <div className="aspect-[16/10] bg-[var(--color-brand-900)]">
                    <ImageWithFallback
                      src={item.imageUrl}
                      alt={item.imageAlt}
                      fallbackTitle={item.title}
                      className="w-full h-full object-cover object-center"
                    />
                  </div>
                  <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                    <div className="space-y-1.5">
                      <p className="text-xs font-medium text-[var(--color-accent-700)] tabular-nums">
                        {item.category}
                        <span aria-hidden="true" className="mx-1.5 text-[var(--color-border-strong)]">·</span>
                        <span className="text-[var(--color-text-muted)]">{item.duration}</span>
                      </p>
                      <h3 className="font-display font-bold text-lg text-[var(--color-brand-950)]">
                        {item.title}
                      </h3>
                      <p className="text-sm text-[var(--color-text-secondary)] leading-relaxed">
                        {item.shortDescription}
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2.5">
                      <LinkButton to={APP_ROUTES.formationDetail(item.slug)} variant="secondary" size="sm">
                        <span>Découvrir</span>
                        <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                      </LinkButton>
                      <LinkButton
                        to={buildRegistrationHref(item.slug, centre.id)}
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
        </div>
      </section>
    </>
  );
}
