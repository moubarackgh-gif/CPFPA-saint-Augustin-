import { Lock, Mail, MapPin, MessageCircle, Phone, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { APP_ROUTES } from '../../app/routes';
import { trackEvent } from '../../modules/analytics/analyticsService';
import { contentService } from '../../services/contentService';
import type { InstitutionInfo } from '../../types/domain';
import { buildWhatsappHref } from '../../utils/validation';

type LegalModalType = 'legal' | 'privacy' | null;

export function Footer() {
  const [modalType, setModalType] = useState<LegalModalType>(null);
  const [institution, setInstitution] = useState<InstitutionInfo | null>(null);
  const year = new Date().getFullYear();

  useEffect(() => {
    let active = true;
    contentService.getInstitution()
      .then((content) => { if (active) setInstitution(content); })
      .catch(() => {});
    return () => { active = false; };
  }, []);

  const name = institution?.name ?? 'CPFPA SAINT AUGUSTIN';
  const contact = institution?.contact;
  const whatsappHref = buildWhatsappHref(contact?.whatsapp ?? '');

  return (
    <footer className="bg-[var(--color-brand-950)] text-[var(--color-text-inverse-muted)] border-t border-white/10">
      <div className="site-container py-14 md:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-10 lg:gap-12">
          <div className="space-y-4">
            <Link to={APP_ROUTES.home} className="font-display font-bold text-xl text-white tracking-tight inline-block">
              {name}
            </Link>
            <p className="text-sm leading-relaxed text-[var(--color-text-inverse-muted)] max-w-sm">
              {institution?.slogan ?? 'Formation • Compétences'}
            </p>
          </div>

          <div className="space-y-4">
            <h2 className="font-display font-semibold text-sm text-white">Coordonnées</h2>
            <ul className="space-y-3 text-sm">
              {contact?.address && <li className="flex items-start gap-3"><MapPin className="w-4 h-4 mt-0.5 shrink-0 text-[#f6be86]" aria-hidden="true" /><span>{contact.address}</span></li>}
              {contact?.phone && <li className="flex items-center gap-3"><Phone className="w-4 h-4 shrink-0 text-[#f6be86]" aria-hidden="true" /><a href={`tel:${contact.phone.replace(/\s+/g, '')}`} className="hover:text-white transition-colors tabular-nums">{contact.phone}</a></li>}
              {contact?.whatsapp && <li className="flex items-center gap-3"><MessageCircle className="w-4 h-4 shrink-0 text-[#f6be86]" aria-hidden="true" /><a href={whatsappHref} target="_blank" rel="noreferrer" onClick={() => trackEvent('whatsapp_click', { path: window.location.pathname })} className="hover:text-white transition-colors tabular-nums">WhatsApp : {contact.whatsapp}</a></li>}
              {contact?.email && <li className="flex items-center gap-3"><Mail className="w-4 h-4 shrink-0 text-[#f6be86]" aria-hidden="true" /><a href={`mailto:${contact.email}`} onClick={() => trackEvent('email_click', { path: window.location.pathname })} className="hover:text-white transition-colors">{contact.email}</a></li>}
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-white/12 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 text-xs text-white/70">
          <p>© <span className="tabular-nums">{year}</span> {name}. Tous droits réservés.</p>
          <div className="flex flex-wrap items-center gap-5">
            <Link to={APP_ROUTES.directeurGeneral} className="inline-flex items-center gap-1.5 hover:text-white transition-colors" aria-label="Accès réservé à l'administration">
              <Lock className="w-3 h-3" aria-hidden="true" /><span>Accès réservé</span>
            </Link>
            <button type="button" onClick={() => setModalType('legal')} className="hover:text-white transition-colors cursor-pointer">Mentions légales</button>
            <button type="button" onClick={() => setModalType('privacy')} className="hover:text-white transition-colors cursor-pointer">Politique de confidentialité</button>
          </div>
        </div>
      </div>

      {modalType && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/65 p-4" role="dialog" aria-modal="true" aria-labelledby="legal-modal-title" onClick={() => setModalType(null)}>
          <div className="bg-white text-[var(--color-text-primary)] rounded-[var(--radius-lg)] max-w-lg w-full p-6 md:p-8 shadow-[var(--shadow-elevated)]" onClick={(event) => event.stopPropagation()}>
            <div className="flex items-start justify-between gap-4 mb-4">
              <h3 id="legal-modal-title" className="font-display font-bold text-xl text-[var(--color-brand-950)]">{modalType === 'legal' ? 'Mentions légales' : 'Politique de confidentialité'}</h3>
              <button type="button" aria-label="Fermer la fenêtre" onClick={() => setModalType(null)} className="p-2 -m-2 text-[var(--color-text-muted)] hover:text-[var(--color-brand-950)] cursor-pointer"><X className="w-5 h-5" aria-hidden="true" /></button>
            </div>
            <p className="text-sm leading-relaxed text-[var(--color-text-secondary)]">
              {modalType === 'legal'
                ? institution?.legalNotice ?? 'Les informations légales sont disponibles auprès du CPFPA Saint-Augustin.'
                : institution?.privacyPolicy ?? 'Pour toute question relative aux données personnelles, contactez le CPFPA Saint-Augustin.'}
            </p>
            <div className="mt-6 flex justify-end">
              <button type="button" onClick={() => setModalType(null)} className="px-4 py-2 text-sm font-medium rounded-[var(--radius-md)] bg-[var(--color-brand-950)] text-white hover:opacity-90">Fermer</button>
            </div>
          </div>
        </div>
      )}
    </footer>
  );
}
