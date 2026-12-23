import { ArrowLeft, ArrowRight, Check, Copy, MapPin, MessageCircle } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { APP_ROUTES, buildRegistrationHref } from '../../app/routes';
import { useDocumentMeta } from '../../hooks/useDocumentMeta';
import { subscribeDemoStore } from '../../repositories/demo/demoStore';
import { trackEvent } from '../analytics/analyticsService';
import {
  buildFormationPublicUrl,
  buildFormationWhatsappShareUrl,
  copyTextToClipboard,
} from '../integrations/shareService';
import { centreService } from '../../services/centreService';
import { formationService } from '../../services/formationService';
import type { Formation, TrainingCentre } from '../../types/domain';
import { Breadcrumb } from '../../components/ui/Breadcrumb';
import { LinkButton } from '../../components/ui/Button';
import { ImageWithFallback } from '../../components/ui/ImageWithFallback';

export function FormationDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const [formation, setFormation] = useState<Formation | null>(null);
  const [centres, setCentres] = useState<TrainingCentre[]>([]);
  const [related, setRelated] = useState<Formation[]>([]);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);

  useDocumentMeta({
    title: formation
      ? `${formation.title} — CPFPA Saint-Augustin`
      : 'Formation — CPFPA Saint-Augustin',
    description: formation
      ? formation.shortDescription
      : "Consultez les modalités, la durée et les centres associés à cette formation du CPFPA Saint-Augustin.",
  });

  useEffect(() => {
    let active = true;
    setLoading(true);

    async function load(trackView: boolean) {
      if (!slug) {
        setFormation(null);
        setLoading(false);
        return;
      }

      const current = await formationService.getBySlug(slug);
      if (!active) return;

      if (!current) {
        setFormation(null);
        setLoading(false);
        return;
      }

      if (trackView) {
        trackEvent('formation_view', {
          slug: current.slug,
          title: current.title,
          category: current.category,
        });
      }

      const [associatedCentres, allFormations] = await Promise.all([
        centreService.listByIds(current.centreIds),
        formationService.list(),
      ]);

      if (!active) return;
      setFormation(current);
      setCentres(associatedCentres);
      setRelated(allFormations.filter((item) => item.id !== current.id).slice(0, 3));
      setLoading(false);
    }

    load(true).catch(() => {
      if (active) setLoading(false);
    });

    const unsubscribe = subscribeDemoStore(() => {
      load(false).catch(() => {});
    });

    return () => {
      active = false;
      unsubscribe();
    };
  }, [slug]);

  async function handleCopyLink() {
    if (!formation) return;
    const ok = await copyTextToClipboard(buildFormationPublicUrl(formation.slug));
    if (ok) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    }
  }

  if (loading) {
    return (
      <div className="site-container py-24 text-center text-sm text-[var(--color-text-muted)]">
        Chargement de la fiche de formation…
      </div>
    );
  }

  if (!formation) {
    return (
      <div className="site-container py-24 text-center space-y-5">
        <h1 className="font-display font-bold text-2xl text-[var(--color-brand-950)]">
          Formation introuvable
        </h1>
        <p className="text-sm text-[var(--color-text-secondary)]">
          La fiche demandée n'existe pas ou a été déplacée.
        </p>
        <LinkButton to={APP_ROUTES.formations} variant="primary" size="md">
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Retour au catalogue</span>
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
              { label: 'Formations', to: APP_ROUTES.formations },
              { label: formation.title },
            ]}
          />
          <p className="text-sm font-semibold text-[#f6be86] mb-2">
            {formation.category}
            <span aria-hidden="true" className="mx-2 text-white/40">·</span>
            <span className="text-white/90">{formation.availability}</span>
          </p>
          <h1 className="font-display font-bold text-3xl md:text-4xl lg:text-[42px] tracking-tight leading-tight max-w-3xl">
            {formation.title}
          </h1>
          <p className="mt-4 text-base md:text-lg text-[var(--color-text-inverse-muted)] max-w-[65ch] leading-relaxed">
            {formation.shortDescription}
          </p>
        </div>
      </section>

      <section className="site-section">
        <div className="site-container space-y-10">
          <DemoNoticeBanner message="Les tarifs, dates de session, conditions d'admission et certifications présentés ci-dessous sont fictifs à des fins de démonstration." />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            {/* Colonne principale */}
            <div className="lg:col-span-8 space-y-10">
              <div className="aspect-[16/9] rounded-[var(--radius-xl)] overflow-hidden bg-[var(--color-brand-900)] border border-[var(--color-border)]">
                <ImageWithFallback
                  src={formation.imageUrl}
                  alt={formation.imageAlt}
                  loading="eager"
                  fallbackTitle={formation.title}
                  className="w-full h-full object-cover object-center"
                />
              </div>

              <div className="space-y-4">
                <h2 className="font-display font-bold text-2xl text-[var(--color-brand-950)]">
                  Présentation du parcours
                </h2>
                <p className="text-base leading-relaxed text-[var(--color-text-secondary)] max-w-[70ch]">
                  {formation.fullDescription}
                </p>
              </div>

              <div className="space-y-4 pt-6 border-t border-[var(--color-border)]">
                <h2 className="font-display font-bold text-xl text-[var(--color-brand-950)]">
                  Objectifs pédagogiques
                </h2>
                <ul className="space-y-3">
                  {formation.objectives.map((objective) => (
                    <li key={objective} className="flex items-start gap-3 text-[15px] text-[var(--color-text-secondary)]">
                      <Check className="w-5 h-5 mt-0.5 shrink-0 text-[var(--color-brand-700)]" aria-hidden="true" />
                      <span>{objective}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="space-y-4 pt-6 border-t border-[var(--color-border)]">
                <h2 className="font-display font-bold text-xl text-[var(--color-brand-950)]">
                  Conditions d'admission
                </h2>
                <ul className="space-y-2.5 list-disc pl-5 text-[15px] text-[var(--color-text-secondary)]">
                  {formation.admissionRequirements.map((req) => (
                    <li key={req}>{req}</li>
                  ))}
                </ul>
              </div>

              <div className="space-y-4 pt-6 border-t border-[var(--color-border)]">
                <h2 className="font-display font-bold text-xl text-[var(--color-brand-950)]">
                  Rythme et validation
                </h2>
                <p className="text-[15px] leading-relaxed text-[var(--color-text-secondary)]">
                  {formation.scheduleSummary}
                </p>
                <p className="text-sm font-medium text-[var(--color-brand-900)]">
                  Attestation / préparation : {formation.certificationLabel}
                </p>
              </div>
            </div>

            {/* Encadré latéral d'informations clés */}
            <aside className="lg:col-span-4 lg:sticky lg:top-24 bg-white border border-[var(--color-border)] rounded-[var(--radius-lg)] p-6 space-y-6 shadow-[var(--shadow-card)]">
              <h2 className="font-display font-bold text-lg text-[var(--color-brand-950)]">
                Informations clés
              </h2>

              <dl className="divide-y divide-[var(--color-border)] text-sm">
                {formation.requiredLevel && <div className="py-3 flex items-baseline justify-between gap-4"><dt className="text-[var(--color-text-muted)]">Niveau requis</dt><dd className="font-semibold text-[var(--color-brand-950)] text-right">{formation.requiredLevel}</dd></div>}
                {formation.registrationFeeXof ? <div className="py-3 flex items-baseline justify-between gap-4"><dt className="text-[var(--color-text-muted)]">Droit d'inscription</dt><dd className="font-semibold text-[var(--color-brand-950)]">{formation.registrationFeeXof.toLocaleString('fr-FR')} FCFA</dd></div> : null}
                <div className="py-3 flex items-baseline justify-between gap-4">
                  <dt className="text-[var(--color-text-muted)]">Durée</dt>
                  <dd className="font-semibold text-[var(--color-brand-950)] tabular-nums">
                    {formation.duration}
                  </dd>
                </div>
                <div className="py-3 flex items-baseline justify-between gap-4">
                  <dt className="text-[var(--color-text-muted)]">Scolarité</dt>
                  <dd className="font-semibold text-[var(--color-brand-950)] tabular-nums text-right">
                    {formation.tuitionLabel}
                  </dd>
                </div>
                {formation.uniformFeeXof ? <div className="py-3 flex items-baseline justify-between gap-4"><dt className="text-[var(--color-text-muted)]">Uniforme + T-shirt</dt><dd className="font-semibold text-[var(--color-brand-950)]">{formation.uniformFeeXof.toLocaleString('fr-FR')} FCFA</dd></div> : null}
                {formation.requiredEquipment && <div className="py-3 flex items-baseline justify-between gap-4"><dt className="text-[var(--color-text-muted)]">Matériel obligatoire</dt><dd className="font-semibold text-[var(--color-brand-950)] text-right">{formation.requiredEquipment}</dd></div>}
                {formation.nextSessionDate && <div className="py-3 flex items-baseline justify-between gap-4">
                  <dt className="text-[var(--color-text-muted)]">Prochaine rentrée</dt>
                  <dd className="font-medium text-[var(--color-brand-950)] tabular-nums">
                    {formation.nextSessionDate}
                  </dd>
                </div>}
                {formation.registrationDeadline && <div className="py-3 flex items-baseline justify-between gap-4">
                  <dt className="text-[var(--color-text-muted)]">Date limite</dt>
                  <dd className="font-medium text-[var(--color-brand-950)] tabular-nums">
                    {formation.registrationDeadline}
                  </dd>
                </div>}
                <div className="py-3 flex items-baseline justify-between gap-4">
                  <dt className="text-[var(--color-text-muted)]">Disponibilité</dt>
                  <dd className="font-semibold text-[var(--color-brand-900)]">
                    {formation.availability}
                  </dd>
                </div>
              </dl>
              {formation.additionalFees?.length ? <div className="pt-3 border-t border-[var(--color-border)] space-y-2"><p className="text-xs font-semibold text-[var(--color-text-muted)]">Autres frais communiqués</p><ul className="space-y-1">{formation.additionalFees.map((fee) => <li key={fee.label} className="flex justify-between gap-3 text-xs"><span>{fee.label}</span><strong>{fee.amountXof.toLocaleString('fr-FR')} FCFA</strong></li>)}</ul><p className="text-[11px] text-[var(--color-text-muted)]">À confirmer auprès de l’établissement selon la filière.</p></div> : null}

              <div className="space-y-2.5 pt-2 border-t border-[var(--color-border)]">
                <p className="text-xs font-medium text-[var(--color-text-muted)]">
                  Centres associés
                </p>
                <ul className="space-y-2">
                  {centres.map((centre) => (
                    <li key={centre.id}>
                      <Link
                        to={APP_ROUTES.centreDetail(centre.slug)}
                        className="inline-flex items-center gap-2 text-sm font-medium text-[var(--color-brand-900)] hover:text-[var(--color-accent-700)] transition-colors"
                      >
                        <MapPin className="w-4 h-4 shrink-0 text-[var(--color-accent-600)]" aria-hidden="true" />
                        <span>{centre.name}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="space-y-3 pt-2">
                <LinkButton
                  to={buildRegistrationHref(formation.slug)}
                  variant="accent"
                  size="lg"
                  className="w-full"
                >
                  S'inscrire à cette formation
                </LinkButton>
                <LinkButton
                  to={APP_ROUTES.contact}
                  variant="secondary"
                  size="md"
                  className="w-full"
                >
                  Poser une question
                </LinkButton>
              </div>

              <div className="pt-4 border-t border-[var(--color-border)] space-y-2.5">
                <p className="text-xs font-medium text-[var(--color-text-muted)]">
                  Partager cette formation
                </p>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={handleCopyLink}
                    className="inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium rounded-[var(--radius-md)] border border-[var(--color-border-strong)] text-[var(--color-brand-900)] hover:bg-[var(--color-brand-50)] cursor-pointer min-h-[40px] transition-colors"
                  >
                    {copied ? <Check className="w-3.5 h-3.5" aria-hidden="true" /> : <Copy className="w-3.5 h-3.5" aria-hidden="true" />}
                    <span>{copied ? 'Copié' : 'Copier le lien'}</span>
                  </button>
                  <a
                    href={buildFormationWhatsappShareUrl(
                      formation.title,
                      formation.slug,
                      formation.duration,
                    )}
                    target="_blank"
                    rel="noreferrer"
                    onClick={() =>
                      trackEvent('whatsapp_click', {
                        path: `/formations/${formation.slug}`,
                        formationSlug: formation.slug,
                      })
                    }
                    className="inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium rounded-[var(--radius-md)] border border-[var(--color-border-strong)] text-[var(--color-brand-900)] hover:bg-[var(--color-brand-50)] min-h-[40px] transition-colors"
                  >
                    <MessageCircle className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>WhatsApp</span>
                  </a>
                </div>
              </div>
            </aside>
          </div>

          {/* Autres formations */}
          {related.length > 0 && (
            <div className="pt-10 border-t border-[var(--color-border)] space-y-6">
              <h2 className="font-display font-bold text-2xl text-[var(--color-brand-950)]">
                Autres formations à découvrir
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {related.map((item) => (
                  <Link
                    key={item.id}
                    to={APP_ROUTES.formationDetail(item.slug)}
                    className="group bg-white border border-[var(--color-border)] rounded-[var(--radius-lg)] p-5 space-y-2 hover:border-[var(--color-brand-700)] transition-colors"
                  >
                    <p className="text-xs font-medium text-[var(--color-accent-700)]">
                      {item.category}
                      <span aria-hidden="true" className="mx-1.5 text-[var(--color-border-strong)]">·</span>
                      <span className="text-[var(--color-text-muted)] tabular-nums">{item.duration}</span>
                    </p>
                    <h3 className="font-display font-semibold text-base text-[var(--color-brand-950)] group-hover:text-[var(--color-brand-700)]">
                      {item.title}
                    </h3>
                    <span className="inline-flex items-center gap-1 text-sm font-medium text-[var(--color-brand-800)] pt-1">
                      Consulter <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
