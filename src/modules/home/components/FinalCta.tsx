import { ArrowRight } from 'lucide-react';
import { APP_ROUTES, buildRegistrationHref } from '../../../app/routes';
import { LinkButton } from '../../../components/ui/Button';

export function FinalCta({ registrationUrl }: { registrationUrl?: string }) {
  return (
    <section className="site-section bg-[var(--color-brand-900)] text-white">
      <div className="site-container">
        <div className="max-w-3xl mx-auto text-center space-y-6">
          <p className="text-sm font-semibold text-[#f6be86]">Prochaine étape</p>
          <h2 className="font-display font-bold tracking-tight leading-tight text-[var(--text-h2)] text-white">
            Prêt à choisir votre formation ou à démarrer votre inscription ?
          </h2>
          <p className="text-base leading-relaxed text-[var(--color-text-inverse-muted)] max-w-[60ch] mx-auto">
            Parcourez notre catalogue pour découvrir les formations, leurs conditions et les centres concernés. Pour toute question, notre équipe reste à votre écoute.
          </p>
          <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3.5">
            <LinkButton to={APP_ROUTES.formations} variant="outlineInverse" size="lg">
              <span>Découvrir nos formations</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </LinkButton>
            <LinkButton to={buildRegistrationHref(undefined, undefined, registrationUrl)} variant="accent" size="lg">
              S'inscrire maintenant
            </LinkButton>
          </div>
        </div>
      </div>
    </section>
  );
}
