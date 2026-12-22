import { Check, Info } from 'lucide-react';
import { useState } from 'react';
import { DEMO_FORMATIONS } from '../../../data/demo/formations';
import { defaultExternalRegistrationApiAdapter } from '../../integrations/registrationRedirectService';
import {
  getDemoStore,
  publishFormationChanges,
  updateSiteSettings,
} from '../../../repositories/demo/demoStore';
import type { AdminUser } from '../../../types/admin';
import { isValidHttpUrl } from '../../../utils/validation';
import { Button } from '../../../components/ui/Button';

interface AdminRegistrationLinksSectionProps {
  user: AdminUser;
  storeVersion: number;
}

export function AdminRegistrationLinksSection({
  user,
  storeVersion,
}: AdminRegistrationLinksSectionProps) {
  void storeVersion;
  const store = getDemoStore();

  const [generalUrl, setGeneralUrl] = useState(store.settings.generalRegistrationUrl);
  const [formationUrls, setFormationUrls] = useState<Record<string, string>>(() => {
    const map: Record<string, string> = {};
    for (const item of DEMO_FORMATIONS) {
      map[item.id] = store.formations[item.id]?.published.registrationUrl ?? '';
    }
    return map;
  });
  const [feedback, setFeedback] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  function handleSaveGeneral() {
    if (!isValidHttpUrl(generalUrl)) {
      setError('Le lien général doit être une URL valide commençant par https:// ou http://.');
      return;
    }
    setError(null);
    updateSiteSettings(
      {
        phone: store.settings.phone,
        whatsapp: store.settings.whatsapp,
        email: store.settings.email,
        address: store.settings.address,
        hours: store.settings.hours,
        generalRegistrationUrl: generalUrl.trim(),
      },
      'lien_inscription',
      user,
    );
    setFeedback('Lien général d’inscription mis à jour.');
  }

  function handleSaveFormationLink(formationId: string, title: string) {
    const value = (formationUrls[formationId] ?? '').trim();
    if (value.length > 0 && !isValidHttpUrl(value)) {
      setError(`Le lien pour « ${title} » doit commencer par https:// ou http://.`);
      return;
    }
    setError(null);
    const current = getDemoStore().formations[formationId].published;
    publishFormationChanges(
      formationId,
      title,
      { ...current, registrationUrl: value },
      user,
    );
    setFeedback(
      value
        ? `Lien spécifique enregistré pour « ${title} ».`
        : `Lien spécifique retiré pour « ${title} » : le lien général sera utilisé en repli.`,
    );
  }

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="font-display font-bold text-2xl md:text-3xl text-[var(--color-brand-950)] tracking-tight">
          Liens d’inscription externes
        </h1>
        <p className="text-sm text-[var(--color-text-secondary)]">
          Lorsqu’un visiteur clique sur « S’inscrire », le service centralisé utilise le lien spécifique de la formation ou, à défaut, le lien général. Toutes les URL sont validées (HTTP/HTTPS uniquement).
        </p>
      </div>

      {feedback && (
        <div className="rounded-[var(--radius-md)] bg-[var(--color-brand-50)] border border-[var(--color-border)] px-4 py-3 text-sm text-[var(--color-brand-900)]">
          {feedback}
        </div>
      )}
      {error && (
        <div className="rounded-[var(--radius-md)] bg-[var(--color-danger-bg)] border border-red-200 px-4 py-3 text-sm text-[var(--color-danger-text)]">
          {error}
        </div>
      )}

      {/* État API externe */}
      <div className="rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-white p-5 flex items-start gap-3.5 text-sm">
        <Info className="w-5 h-5 mt-0.5 shrink-0 text-[var(--color-brand-700)]" aria-hidden="true" />
        <div className="space-y-1">
          <p className="font-display font-semibold text-[var(--color-brand-950)]">
            Synchronisation des inscriptions confirmées :{' '}
            {defaultExternalRegistrationApiAdapter.isConfigured
              ? 'Connectée'
              : 'Données non disponibles'}
          </p>
          <p className="text-xs text-[var(--color-text-secondary)] leading-relaxed">
            L’interface technique est prête pour se brancher si le développeur de la plateforme d’inscription existante fournit une API autorisée. Aucune synchronisation fictive n’est présentée comme réelle.
          </p>
        </div>
      </div>

      {/* Lien général */}
      <div className="bg-white border border-[var(--color-border)] rounded-[var(--radius-lg)] p-6 space-y-3">
        <label htmlFor="general-link" className="font-display font-semibold text-base text-[var(--color-brand-950)] block">
          Lien général de la plateforme d’inscription (repli)
        </label>
        <div className="flex flex-col sm:flex-row gap-3">
          <input
            id="general-link"
            type="url"
            value={generalUrl}
            onChange={(e) => setGeneralUrl(e.target.value)}
            className="flex-1 min-h-[42px] px-3.5 text-sm rounded-[var(--radius-md)] border border-[var(--color-border-strong)] bg-[var(--color-bg-page)] focus:bg-white"
          />
          <Button variant="primary" size="sm" onClick={handleSaveGeneral}>
            <Check className="w-4 h-4" aria-hidden="true" />
            <span>Enregistrer</span>
          </Button>
        </div>
      </div>

      {/* Liens par formation */}
      <div className="bg-white border border-[var(--color-border)] rounded-[var(--radius-lg)] p-6 space-y-4">
        <h2 className="font-display font-semibold text-base text-[var(--color-brand-950)]">
          Liens spécifiques par formation
        </h2>
        <div className="divide-y divide-[var(--color-border)]">
          {DEMO_FORMATIONS.map((item) => (
            <div key={item.id} className="py-4 first:pt-0 last:pb-0 space-y-2">
              <label
                htmlFor={`reg-link-${item.id}`}
                className="text-sm font-medium text-[var(--color-brand-950)] block"
              >
                {item.title}{' '}
                <span className="text-xs font-normal text-[var(--color-text-muted)]">
                  ({item.category})
                </span>
              </label>
              <div className="flex flex-col sm:flex-row gap-2.5">
                <input
                  id={`reg-link-${item.id}`}
                  type="url"
                  value={formationUrls[item.id] ?? ''}
                  onChange={(e) =>
                    setFormationUrls((prev) => ({ ...prev, [item.id]: e.target.value }))
                  }
                  placeholder="Laisser vide pour utiliser le lien général"
                  className="flex-1 min-h-[40px] px-3 text-xs rounded-[var(--radius-md)] border border-[var(--color-border-strong)] bg-[var(--color-bg-page)] focus:bg-white"
                />
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => handleSaveFormationLink(item.id, item.title)}
                >
                  Valider
                </Button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
