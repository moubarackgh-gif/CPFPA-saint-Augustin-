import { ArrowRight, MessageCircle } from 'lucide-react';
import { APP_ROUTES } from '../../../app/routes';
import { trackEvent } from '../../analytics/analyticsService';
import { LinkButton } from '../../../components/ui/Button';

interface FinalCtaProps {
  whatsappHref: string;
}

export function FinalCta({ whatsappHref }: FinalCtaProps) {
  return (
    <section className="site-section bg-[var(--color-brand-900)] text-white">
      <div className="site-container">
        <div className="max-w-3xl mx-auto text-center space-y-6">
          <p className="text-sm font-semibold text-[#f6be86]">Prochaine étape</p>
          <h2 className="font-display font-bold tracking-tight leading-tight text-[var(--text-h2)] text-white">
            Prêt à choisir votre formation ou à démarrer votre inscription ?
          </h2>
          <p className="text-base leading-relaxed text-[var(--color-text-inverse-muted)] max-w-[60ch] mx-auto">
            Parcourez notre catalogue pour découvrir les formations, leurs conditions et les centres concernés. Pour toute question, notre assistant virtuel peut vous guider.
          </p>
          <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3.5">
            <LinkButton to={APP_ROUTES.formations} variant="outlineInverse" size="lg">
              <span>Découvrir nos formations</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </LinkButton>
            <LinkButton to={APP_ROUTES.formations} variant="accent" size="lg">
              S'inscrire maintenant
            </LinkButton>
          </div>
          {whatsappHref && (
            <div className="pt-3 space-y-2">
              <p className="text-sm text-white/75">Pour un échange plus approfondi avec un membre du secrétariat :</p>
              <a href={whatsappHref} target="_blank" rel="noreferrer" onClick={() => trackEvent('whatsapp_click', { path: '/' })} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-[var(--radius-md)] border border-white/35 px-5 py-3 text-sm font-semibold text-white transition hover:bg-white/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white">
                <MessageCircle className="w-4 h-4" aria-hidden="true" />
                Contacter directement le secrétariat sur WhatsApp
              </a>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
