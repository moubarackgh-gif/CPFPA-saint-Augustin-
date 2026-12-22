import { appConfig } from '../../app/config';
import { DEMO_FORMATIONS } from '../../data/demo/formations';
import { getDemoStore, recordDemoAnalyticsEvent } from '../../repositories/demo/demoStore';
import { sanitizeExternalUrl } from '../../utils/validation';

export interface RegistrationResolution {
  mode: 'demo' | 'external';
  targetUrl: string;
  usedSpecificLink: boolean;
  formationSlug?: string;
  formationTitle?: string;
  centreId?: string;
  urlValid: boolean;
}

/**
 * Interface d'extension future permettant de se connecter à l'API autorisée
 * de la plateforme d'inscription existante.
 * Aucune synchronisation fictive n'est simulée comme réelle.
 */
export interface ExternalRegistrationApiAdapter {
  readonly isConfigured: boolean;
  fetchConfirmedRegistrationsCount(period: {
    startIso: string;
    endIso: string;
  }): Promise<{ available: boolean; count: number | null }>;
}

export const defaultExternalRegistrationApiAdapter: ExternalRegistrationApiAdapter = {
  isConfigured: false,
  async fetchConfirmedRegistrationsCount() {
    return { available: false, count: null };
  },
};

export function resolveManagedRegistration(
  formationSlug?: string,
  centreId?: string,
): RegistrationResolution {
  const store = getDemoStore();
  const baseFormation = formationSlug
    ? DEMO_FORMATIONS.find((item) => item.slug === formationSlug)
    : undefined;
  const managed = baseFormation ? store.formations[baseFormation.id] : undefined;

  const specificRaw = managed?.published.registrationUrl?.trim() ?? '';
  const generalRaw =
    store.settings.generalRegistrationUrl?.trim() || appConfig.externalRegistrationBaseUrl;

  const safeSpecific = sanitizeExternalUrl(specificRaw);
  const safeGeneral = sanitizeExternalUrl(generalRaw);

  const usedSpecificLink = Boolean(safeSpecific);
  const baseUrl = safeSpecific ?? safeGeneral;

  if (!baseUrl) {
    return {
      mode: 'demo',
      targetUrl: '',
      usedSpecificLink: false,
      formationSlug,
      formationTitle: baseFormation?.title,
      centreId,
      urlValid: false,
    };
  }

  const parsed = new URL(baseUrl);
  if (centreId) parsed.searchParams.set('centre', centreId);
  parsed.searchParams.set('source', 'site-vitrine-horizon');

  return {
    mode: appConfig.externalRegistrationEnabled ? 'external' : 'demo',
    targetUrl: parsed.toString(),
    usedSpecificLink,
    formationSlug,
    formationTitle: baseFormation?.title,
    centreId,
    urlValid: true,
  };
}

/**
 * Service centralisé de clic sur « S'inscrire ».
 * Une panne éventuelle du suivi statistique ne bloque jamais la redirection.
 */
export function registerClickAndResolve(
  formationSlug?: string,
  centreId?: string,
  sourcePath?: string,
): RegistrationResolution {
  const resolved = resolveManagedRegistration(formationSlug, centreId);

  try {
    recordDemoAnalyticsEvent({
      kind: 'registration_click',
      path: sourcePath ?? (formationSlug ? `/formations/${formationSlug}` : '/'),
      formationSlug: resolved.formationSlug,
      formationTitle: resolved.formationTitle,
    });
  } catch {
    // Non bloquant par conception
  }

  return resolved;
}
