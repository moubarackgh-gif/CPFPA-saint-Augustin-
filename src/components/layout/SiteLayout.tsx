import { useEffect, useState } from 'react';
import { MessageCircle } from 'lucide-react';
import { Outlet, useLocation } from 'react-router-dom';
import { trackEvent } from '../../modules/analytics/analyticsService';
import { buildOfficialWhatsappContactUrl } from '../../modules/integrations/shareService';
import { Footer } from './Footer';
import { Header } from './Header';
import { contentService } from '../../services/contentService';

const WHATSAPP_TOPIC = 'vos formations, les conditions d’inscription et les tarifs';

export function SiteLayout() {
  const { pathname } = useLocation();
  const [whatsappHref, setWhatsappHref] = useState('');

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
    trackEvent('page_view', { path: pathname });
  }, [pathname]);

  useEffect(() => {
    let active = true;
    contentService.getInstitution()
      .then((institution) => {
        if (active) {
          setWhatsappHref(buildOfficialWhatsappContactUrl(institution.contact.whatsapp, WHATSAPP_TOPIC));
        }
      })
      .catch(() => {});
    return () => { active = false; };
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-[var(--color-bg-page)] text-[var(--color-text-primary)]">
      <Header />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
      {whatsappHref && (
        <a
          href={whatsappHref}
          target="_blank"
          rel="noreferrer"
          aria-label="Contacter le CPFPA Saint-Augustin sur WhatsApp"
          title="Contacter l’établissement sur WhatsApp"
          onClick={() => trackEvent('whatsapp_click', { path: pathname })}
          className="fixed bottom-5 right-5 z-40 inline-flex h-14 w-14 items-center justify-center rounded-full bg-[#25D366] text-white shadow-lg transition-transform hover:scale-105 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#25D366]"
        >
          <MessageCircle className="h-7 w-7" aria-hidden="true" />
        </a>
      )}
    </div>
  );
}
