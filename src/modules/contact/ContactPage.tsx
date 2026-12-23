import { Clock, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { useEffect, useState } from 'react';
import { APP_ROUTES } from '../../app/routes';
import { useDocumentMeta } from '../../hooks/useDocumentMeta';
import { trackEvent } from '../analytics/analyticsService';
import { buildOfficialWhatsappContactUrl } from '../integrations/shareService';
import { centreService } from '../../services/centreService';
import { contentService } from '../../services/contentService';
import type { InstitutionInfo, TrainingCentre } from '../../types/domain';
import { Breadcrumb } from '../../components/ui/Breadcrumb';

const WHATSAPP_TOPIC = 'vos formations, les conditions d’inscription et les tarifs';

export function ContactPage() {
  useDocumentMeta({
    title: 'Contact — CPFPA Saint-Augustin',
    description:
      'Contactez directement le CPFPA Saint-Augustin sur WhatsApp pour vos questions sur les formations, les admissions et les centres.',
  });

  const [institution, setInstitution] = useState<InstitutionInfo | null>(null);
  const [centres, setCentres] = useState<TrainingCentre[]>([]);

  useEffect(() => {
    let active = true;
    Promise.all([contentService.getInstitution(), centreService.list()])
      .then(([inst, list]) => {
        if (!active) return;
        setInstitution(inst);
        setCentres(list);
      })
      .catch(() => {});
    return () => { active = false; };
  }, []);

  const whatsappUrl = institution
    ? buildOfficialWhatsappContactUrl(institution.contact.whatsapp, WHATSAPP_TOPIC)
    : '';

  return (
    <>
      <section className="bg-[var(--color-brand-900)] text-white py-12 md:py-16">
        <div className="site-container">
          <Breadcrumb
            inverse
            entries={[
              { label: 'Accueil', to: APP_ROUTES.home },
              { label: 'Contact' },
            ]}
          />
          <h1 className="font-display font-bold text-3xl md:text-4xl tracking-tight leading-tight">
            Contact et orientation
          </h1>
          <p className="mt-3 text-base text-[var(--color-text-inverse-muted)] max-w-[65ch]">
            Une question sur nos formations, les admissions ou nos centres ? Écrivez directement à notre établissement sur WhatsApp.
          </p>
        </div>
      </section>

      <section className="site-section">
        <div className="site-container space-y-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            <div className="lg:col-span-7 bg-white border border-[var(--color-border)] rounded-[var(--radius-lg)] p-6 md:p-8 shadow-[var(--shadow-card)] space-y-5">
              <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-[#25D366]/10 text-[#168A43]">
                <MessageCircle className="w-6 h-6" aria-hidden="true" />
              </div>
              <div className="space-y-2">
                <h2 className="font-display font-bold text-2xl text-[var(--color-brand-950)]">
                  Écrire à l’établissement
                </h2>
                <p className="text-sm leading-relaxed text-[var(--color-text-secondary)] max-w-xl">
                  Contactez-nous directement sur WhatsApp. Un message est déjà préparé pour vous : vous pourrez le compléter ou le modifier avant de l’envoyer.
                </p>
              </div>
              {institution ? (
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noreferrer"
                  onClick={() => trackEvent('whatsapp_click', { path: '/contact' })}
                  className="inline-flex min-h-12 items-center justify-center gap-2 rounded-[var(--radius-md)] bg-[#25D366] px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#1EBD5A] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#25D366]"
                >
                  <MessageCircle className="w-5 h-5" aria-hidden="true" />
                  Contacter l’établissement sur WhatsApp
                </a>
              ) : (
                <p role="status" className="text-sm text-[var(--color-text-muted)]">
                  Chargement des coordonnées officielles…
                </p>
              )}
              <p className="text-xs text-[var(--color-text-muted)]">
                Le message ne sera envoyé qu’après votre validation dans WhatsApp.
              </p>
            </div>

            <div className="lg:col-span-5 space-y-6">
              {institution && (
                <div className="bg-white border border-[var(--color-border)] rounded-[var(--radius-lg)] p-6 space-y-4">
                  <h2 className="font-display font-bold text-lg text-[var(--color-brand-950)]">
                    CPFPA Saint-Augustin
                  </h2>
                  <ul className="space-y-3 text-sm text-[var(--color-text-secondary)]">
                    <li className="flex items-start gap-3">
                      <MapPin className="w-4 h-4 mt-0.5 shrink-0 text-[var(--color-accent-600)]" aria-hidden="true" />
                      <span>{institution.contact.address}</span>
                    </li>
                    <li className="flex items-start gap-3">
                      <Clock className="w-4 h-4 mt-0.5 shrink-0 text-[var(--color-accent-600)]" aria-hidden="true" />
                      <span>{institution.contact.hours}</span>
                    </li>
                    <li className="flex items-center gap-3">
                      <Phone className="w-4 h-4 shrink-0 text-[var(--color-accent-600)]" aria-hidden="true" />
                      <span className="tabular-nums">{institution.contact.phone}</span>
                    </li>
                    <li className="flex items-center gap-3">
                      <MessageCircle className="w-4 h-4 shrink-0 text-[var(--color-accent-600)]" aria-hidden="true" />
                      <a
                        href={whatsappUrl}
                        target="_blank"
                        rel="noreferrer"
                        onClick={() => trackEvent('whatsapp_click', { path: '/contact' })}
                        className="tabular-nums hover:text-[var(--color-brand-900)]"
                      >
                        WhatsApp : {institution.contact.whatsapp}
                      </a>
                    </li>
                    <li className="flex items-center gap-3">
                      <Mail className="w-4 h-4 shrink-0 text-[var(--color-accent-600)]" aria-hidden="true" />
                      <a
                        href={`mailto:${institution.contact.email}`}
                        onClick={() => trackEvent('email_click', { path: '/contact' })}
                        className="hover:text-[var(--color-brand-900)]"
                      >
                        {institution.contact.email}
                      </a>
                    </li>
                  </ul>
                </div>
              )}

              <div className="bg-white border border-[var(--color-border)] rounded-[var(--radius-lg)] p-6 space-y-4">
                <h2 className="font-display font-bold text-lg text-[var(--color-brand-950)]">
                  Contacts par centre
                </h2>
                <div className="divide-y divide-[var(--color-border)]">
                  {centres.map((centre) => (
                    <div key={centre.id} className="py-3.5 first:pt-0 last:pb-0 space-y-1 text-sm">
                      <p className="font-display font-semibold text-[var(--color-brand-950)]">
                        {centre.name}
                      </p>
                      {centre.address && <p className="text-xs text-[var(--color-text-muted)]">{centre.address}</p>}
                      <p className="text-xs text-[var(--color-text-secondary)] tabular-nums">
                        {centre.phone} · {centre.email}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
