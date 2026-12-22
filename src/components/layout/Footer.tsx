import { Mail, MapPin, MessageCircle, Phone, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { APP_ROUTES, MAIN_NAV_ITEMS, buildRegistrationHref } from '../../app/routes';
import { DEMO_INSTITUTION } from '../../data/demo/institution';
import { trackEvent } from '../../modules/analytics/analyticsService';
import { getDemoStore, subscribeDemoStore } from '../../repositories/demo/demoStore';
import { buildWhatsappHref } from '../../utils/validation';

type LegalModalType = 'legal' | 'privacy' | null;

export function Footer() {
  const [modalType, setModalType] = useState<LegalModalType>(null);
  const [settings, setSettings] = useState(() => getDemoStore().settings);
  const year = new Date().getFullYear();

  useEffect(() => {
    return subscribeDemoStore(() => {
      setSettings(getDemoStore().settings);
    });
  }, []);

  const whatsappHref = buildWhatsappHref(settings.whatsapp);

  return (
    <footer className="bg-[var(--color-brand-950)] text-[var(--color-text-inverse-muted)] border-t border-white/10">
      <div className="site-container py-14 md:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-8">
          {/* Identité */}
          <div className="lg:col-span-4 space-y-4">
            <Link
              to={APP_ROUTES.home}
              className="font-display font-bold text-xl text-white tracking-tight inline-block"
            >
              {DEMO_INSTITUTION.name}
            </Link>
            <p className="text-sm leading-relaxed text-[var(--color-text-inverse-muted)] max-w-sm">
              {DEMO_INSTITUTION.slogan}
            </p>
            <p className="text-xs leading-relaxed text-white/60 max-w-sm">
              Site vitrine de démonstration. Les coordonnées, tarifs, dates et contenus présentés sont fictifs et prêts à être connectés aux données officielles.
            </p>
          </div>

          {/* Navigation rapide */}
          <div className="lg:col-span-3 space-y-4">
            <h2 className="font-display font-semibold text-sm text-white">Navigation rapide</h2>
            <ul className="space-y-2.5 text-sm">
              {MAIN_NAV_ITEMS.map((item) => (
                <li key={item.to}>
                  <Link to={item.to} className="hover:text-white transition-colors">
                    {item.label}
                  </Link>
                </li>
              ))}
              <li>
                <Link to={buildRegistrationHref()} className="text-[#f6be86] hover:text-white font-medium transition-colors">
                  S'inscrire (plateforme externe)
                </Link>
              </li>
              <li>
                <Link to={APP_ROUTES.administration} className="text-white/75 hover:text-white transition-colors">
                  Espace administration
                </Link>
              </li>
            </ul>
          </div>

          {/* Coordonnées */}
          <div className="lg:col-span-5 space-y-4">
            <h2 className="font-display font-semibold text-sm text-white">Coordonnées (démonstration)</h2>
            <ul className="space-y-3 text-sm">
              <li className="flex items-start gap-3">
                <MapPin className="w-4 h-4 mt-0.5 shrink-0 text-[#f6be86]" aria-hidden="true" />
                <span>{settings.address}</span>
              </li>
              <li className="flex items-center gap-3">
                <Phone className="w-4 h-4 shrink-0 text-[#f6be86]" aria-hidden="true" />
                <a
                  href={`tel:${settings.phone.replace(/\s+/g, '')}`}
                  className="hover:text-white transition-colors tabular-nums"
                >
                  {settings.phone}
                </a>
              </li>
              <li className="flex items-center gap-3">
                <MessageCircle className="w-4 h-4 shrink-0 text-[#f6be86]" aria-hidden="true" />
                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noreferrer"
                  onClick={() => trackEvent('whatsapp_click', { path: window.location.pathname })}
                  className="hover:text-white transition-colors tabular-nums"
                >
                  WhatsApp : {settings.whatsapp}
                </a>
              </li>
              <li className="flex items-center gap-3">
                <Mail className="w-4 h-4 shrink-0 text-[#f6be86]" aria-hidden="true" />
                <a
                  href={`mailto:${settings.email}`}
                  onClick={() => trackEvent('email_click', { path: window.location.pathname })}
                  className="hover:text-white transition-colors"
                >
                  {settings.email}
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Barre légale */}
        <div className="mt-12 pt-6 border-t border-white/12 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 text-xs text-white/70">
          <p>
            © <span className="tabular-nums">{year}</span> {DEMO_INSTITUTION.name}. Tous droits réservés (maquette fictive).
          </p>
          <div className="flex flex-wrap items-center gap-5">
            <button
              type="button"
              onClick={() => setModalType('legal')}
              className="hover:text-white transition-colors cursor-pointer"
            >
              Mentions légales
            </button>
            <button
              type="button"
              onClick={() => setModalType('privacy')}
              className="hover:text-white transition-colors cursor-pointer"
            >
              Politique de confidentialité
            </button>
          </div>
        </div>
      </div>

      {/* Modale d'information légale */}
      {modalType && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/65 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="legal-modal-title"
          onClick={() => setModalType(null)}
        >
          <div
            className="bg-white text-[var(--color-text-primary)] rounded-[var(--radius-lg)] max-w-lg w-full p-6 md:p-8 shadow-[var(--shadow-elevated)]"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 mb-4">
              <h3 id="legal-modal-title" className="font-display font-bold text-xl text-[var(--color-brand-950)]">
                {modalType === 'legal' ? 'Mentions légales' : 'Politique de confidentialité'}
              </h3>
              <button
                type="button"
                aria-label="Fermer la fenêtre"
                onClick={() => setModalType(null)}
                className="p-2 -m-2 text-[var(--color-text-muted)] hover:text-[var(--color-brand-950)] cursor-pointer"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>
            <p className="text-sm leading-relaxed text-[var(--color-text-secondary)]">
              {modalType === 'legal' ? DEMO_INSTITUTION.legalNotice : DEMO_INSTITUTION.privacyPolicy}
            </p>
            <div className="mt-6 flex justify-end">
              <button
                type="button"
                onClick={() => setModalType(null)}
                className="px-4 py-2 text-sm font-medium rounded-[var(--radius-md)] bg-[var(--color-brand-900)] text-white hover:bg-[var(--color-brand-800)] cursor-pointer min-h-[40px]"
              >
                Fermer
              </button>
            </div>
          </div>
        </div>
      )}
    </footer>
  );
}
